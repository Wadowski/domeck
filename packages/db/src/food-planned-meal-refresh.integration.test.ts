// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { withPlannedMealFamilyRefresh, withPlannedMealVersionRefresh } from "./index.js";
import type { SettingExecutor } from "./types.js";

const RLS_VIOLATION = /row-level security/;

describe("food planned meal refresh policies migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const owner = randomUUID();
  const otherMember = randomUUID();
  const outsider = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const mealId = randomUUID();
  const includedVersionId = randomUUID();
  const otherVersionId = randomUUID();
  const familyPlanId = randomUUID();
  const otherFamilyPlanId = randomUUID();
  const familyItemId = randomUUID();
  const otherFamilyItemId = randomUUID();
  const unrelatedItemId = randomUUID();

  const settingExecutorOf = (client: Client): SettingExecutor => ({
    $executeRawUnsafe: (query: string, ...values: unknown[]) => client.query(query, values),
  });

  const inTransaction = async <Row extends Record<string, unknown>>(
    setup: (tx: SettingExecutor) => Promise<void>,
    sql: string,
    values: unknown[] = [],
  ) => {
    await app.query("BEGIN");
    try {
      await setup(settingExecutorOf(app));
      const result = await app.query<Row>(sql, values);
      await app.query("COMMIT");
      return result;
    } catch (error) {
      await app.query("ROLLBACK");
      throw error;
    }
  };

  const withoutRefresh = async (): Promise<void> => undefined;

  const forVersion = (mealVersionId: string) => (tx: SettingExecutor) =>
    withPlannedMealVersionRefresh(tx, mealVersionId);

  const forFamily = (refreshedFamilyId: string) => (tx: SettingExecutor) =>
    withPlannedMealFamilyRefresh(tx, refreshedFamilyId);

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query("BEGIN");
    await db.admin.query(
      `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
       VALUES ($1, $2, $3, 'refresh-meal')`,
      [mealId, owner, includedVersionId],
    );
    await db.admin.query(
      `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
       VALUES ($1, $2, 1, 'Refresh meal', 2), ($3, $2, 2, 'Refresh meal', 2)`,
      [otherVersionId, mealId, includedVersionId],
    );
    await db.admin.query("COMMIT");
    await db.admin.query(
      `INSERT INTO food.family_membership (family_id, user_id, source_version, is_member)
       VALUES ($1, $2, 1, true), ($3, $4, 1, true)`,
      [familyId, owner, otherFamilyId, otherMember],
    );
    await db.admin.query(
      `INSERT INTO food.meal_plan (id, family_id, plan_date)
       VALUES ($1, $2, '2026-06-01'), ($3, $4, '2026-06-01')`,
      [familyPlanId, familyId, otherFamilyPlanId, otherFamilyId],
    );
    await db.admin.query(
      `INSERT INTO food.meal_plan_item
         (id, meal_plan_id, family_id, meal_version_id, food_type, start_time, duration_minutes, servings, created_by)
       VALUES
         ($1, $2, $3, $4, 'lunch', '13:00', 45, 2, $5),
         ($6, $7, $8, $9, 'dinner', '19:00', 45, 2, $10),
         ($11, $7, $8, $12, 'dinner', '19:00', 45, 2, $10)`,
      [
        familyItemId,
        familyPlanId,
        familyId,
        includedVersionId,
        owner,
        otherFamilyItemId,
        otherFamilyPlanId,
        otherFamilyId,
        includedVersionId,
        otherMember,
        unrelatedItemId,
        otherVersionId,
      ],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("shows no plan item and no membership to an outsider without a refresh setting", async () => {
    const items = await inTransaction(withoutRefresh, "SELECT id FROM food.meal_plan_item");
    const memberships = await inTransaction(
      withoutRefresh,
      "SELECT user_id FROM food.family_membership",
    );

    expect([items.rowCount, memberships.rowCount]).toEqual([0, 0]);
  });

  it("shows only the plan items of the refreshed meal version", async () => {
    const items = await inTransaction<{ id: string }>(
      forVersion(includedVersionId),
      "SELECT id FROM food.meal_plan_item",
    );

    expect(items.rows.map((row) => row.id).sort()).toEqual(
      [familyItemId, otherFamilyItemId].sort(),
    );
  });

  it("shows the memberships of only the refreshed family", async () => {
    const members = await inTransaction<{ user_id: string }>(
      forFamily(familyId),
      "SELECT user_id FROM food.family_membership",
    );

    expect(members.rows.map((row) => row.user_id)).toEqual([owner]);
  });

  it("shows the access rows of only the refreshed family", async () => {
    await db.admin.query(
      `INSERT INTO food.meal_plan_access (family_id, member_user_id, access_type)
       VALUES ($1, $2, 'view')`,
      [otherFamilyId, randomUUID()],
    );

    const access = await inTransaction<{ family_id: string }>(
      forFamily(otherFamilyId),
      "SELECT family_id FROM food.meal_plan_access",
    );

    expect(access.rows.map((row) => row.family_id)).toEqual([otherFamilyId]);
  });

  it("changes no plan item inside a refresh", async () => {
    const updated = await inTransaction(
      forVersion(includedVersionId),
      "UPDATE food.meal_plan_item SET servings = 9",
    );

    expect(updated.rowCount).toBe(0);
  });

  it("refuses to add a membership inside a family refresh", async () => {
    await expect(
      inTransaction(
        forFamily(familyId),
        `INSERT INTO food.family_membership (family_id, user_id, source_version, is_member)
         VALUES ($1, $2, 1, true)`,
        [familyId, outsider],
      ),
    ).rejects.toThrow(RLS_VIOLATION);
  });

  it("keeps a plan item of another version hidden from a version refresh", async () => {
    const items = await inTransaction<{ id: string }>(
      forVersion(includedVersionId),
      "SELECT id FROM food.meal_plan_item WHERE id = $1",
      [unrelatedItemId],
    );

    expect(items.rowCount).toBe(0);
  });
});
