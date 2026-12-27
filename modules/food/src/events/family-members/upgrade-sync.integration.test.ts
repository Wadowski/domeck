// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
  userProfileUpdatedV1,
  userTimeZoneUpdatedV1,
} from "@offgrid/contracts";
import { loadMigrations, PRISMA_MIGRATIONS_DIRECTORY, withUserContext } from "@offgrid/db";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { findPlanAccess } from "../../infrastructure/meal-plans/find-plan-access.js";
import { registerFamilyMemberSubscribers } from "./register-family-member-subscribers.js";

const SYNC_MIGRATIONS = [
  "20270105000000_family_member_sync",
  "20270105000100_identity_user_profile_sync",
  "20270105000200_calendar_user_time_zone_sync",
];

const MISSING_MEMBERSHIPS_SQL = `
  SELECT fm.family_id, fm.user_id
    FROM family.family_member fm
    LEFT JOIN food.family_membership f USING (family_id, user_id)
   WHERE f.is_member IS DISTINCT FROM true
     AND fm.user_id = ANY($1::uuid[])`;

const MISSING_NAMES_SQL = `
  SELECT u.user_id
    FROM identity.user_account u
    LEFT JOIN food.user_directory d USING (user_id)
   WHERE d.user_id IS NULL
     AND u.user_id = ANY($1::uuid[])`;

const MISSING_TIME_ZONES_SQL = `
  SELECT z.user_id
    FROM calendar.user_time_zone z
    LEFT JOIN food.user_time_zone f USING (user_id)
   WHERE f.user_id IS NULL
     AND z.user_id = ANY($1::uuid[])`;

describe("food upgrade sync", { timeout: 120_000 }, () => {
  let db: FoodTestDatabase;
  let seeded: { familyIds: string[]; userIds: string[] } = { familyIds: [], userIds: [] };
  let oneFamily: { familyId: string; userId: string };
  let twoFamily: { familyId: string; adminId: string; memberId: string };

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    const familyIdA = randomUUID();
    const familyIdB = randomUUID();
    oneFamily = { familyId: familyIdA, userId: randomUUID() };
    twoFamily = { familyId: familyIdB, adminId: randomUUID(), memberId: randomUUID() };
    seeded = {
      familyIds: [familyIdA, familyIdB],
      userIds: [oneFamily.userId, twoFamily.adminId, twoFamily.memberId],
    };
    await seedUpgradedInstall();
  });

  afterEach(async () => {
    await db.admin.query("DELETE FROM family.family_member WHERE family_id = ANY($1::uuid[])", [
      seeded.familyIds,
    ]);
    await db.admin.query(
      "DELETE FROM family.membership_version WHERE family_id = ANY($1::uuid[])",
      [seeded.familyIds],
    );
    await db.admin.query("DELETE FROM family.family WHERE family_id = ANY($1::uuid[])", [
      seeded.familyIds,
    ]);
    await db.admin.query("DELETE FROM identity.user_account WHERE user_id = ANY($1::uuid[])", [
      seeded.userIds,
    ]);
    await db.admin.query("DELETE FROM calendar.user_time_zone WHERE user_id = ANY($1::uuid[])", [
      seeded.userIds,
    ]);
  });

  const seedUpgradedInstall = async (): Promise<void> => {
    await db.admin.query(
      `INSERT INTO family.family (family_id, name) VALUES ($1, 'Solo'), ($2, 'Shared')`,
      [oneFamily.familyId, twoFamily.familyId],
    );
    await db.admin.query(
      `INSERT INTO family.family_member (family_id, user_id, role)
       VALUES ($1, $2, 'admin'), ($3, $4, 'admin'), ($3, $5, 'member')`,
      [
        oneFamily.familyId,
        oneFamily.userId,
        twoFamily.familyId,
        twoFamily.adminId,
        twoFamily.memberId,
      ],
    );
    await db.admin.query(
      `INSERT INTO family.membership_version (family_id, user_id, source_version)
       VALUES ($1, $2, 2), ($3, $4, 2), ($3, $5, 3)`,
      [
        oneFamily.familyId,
        oneFamily.userId,
        twoFamily.familyId,
        twoFamily.adminId,
        twoFamily.memberId,
      ],
    );
    await db.admin.query(
      `INSERT INTO identity.user_account (user_id, email, display_name, instance_role, status, display_name_version)
       VALUES ($1, $2, 'Ada', 'user', 'active', 2),
              ($3, $4, 'Bea', 'user', 'active', 2),
              ($5, $6, 'Cy', 'user', 'active', 3)`,
      [
        oneFamily.userId,
        `${oneFamily.userId}@example.com`,
        twoFamily.adminId,
        `${twoFamily.adminId}@example.com`,
        twoFamily.memberId,
        `${twoFamily.memberId}@example.com`,
      ],
    );
    await db.admin.query(
      `INSERT INTO calendar.user_time_zone (user_id, time_zone, version) VALUES ($1, 'Europe/Warsaw', 2)`,
      [twoFamily.adminId],
    );
  };

  const runSyncMigrations = async (): Promise<void> => {
    const migrations = await loadMigrations(PRISMA_MIGRATIONS_DIRECTORY);
    for (const name of SYNC_MIGRATIONS) {
      const migration = migrations.find((candidate) => candidate.name === name);
      await db.admin.query(migration?.sql ?? "");
    }
  };

  const deliver = async (errorSink = createMemoryErrorSink()) => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerFamilyMemberSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const planAccessOf = (userId: string, familyId: string) =>
    db.db.$transaction(async (tx) => {
      await withUserContext(tx, userId);
      return findPlanAccess(tx, familyId, userId);
    });

  const missingRows = async (sql: string, ids: string[]) => (await db.admin.query(sql, [ids])).rows;

  const publishMemberRemoved = (familyId: string, userId: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const publishMemberAdded = (familyId: string, userId: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId, sourceVersion },
        { userId, role: "member" },
      ),
    );

  const publishRename = (userId: string, displayName: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userProfileUpdatedV1,
        { userId, sourceVersion },
        { userId, displayName },
      ),
    );

  const publishTimeZone = (userId: string, timeZone: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userTimeZoneUpdatedV1,
        { userId, sourceVersion },
        { userId, timeZone },
      ),
    );

  const publishRoleUpdate = (familyId: string, userId: string, role: "admin" | "member") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberUpdatedV1, { familyId }, { userId, role }),
    );

  const foodRowOf = async (table: string, userId: string) => {
    const { rows } = await db.admin.query(`SELECT * FROM food.${table} WHERE user_id = $1`, [
      userId,
    ]);
    return rows[0];
  };

  const resetNewSubscriberCursor = (subscriber: string) =>
    db.admin.query("UPDATE outbox.subscriber_cursor SET last_sequence = 0 WHERE subscriber = $1", [
      subscriber,
    ]);

  it("finds family members, names and time zones missing from food before the sync", async () => {
    expect(await planAccessOf(oneFamily.userId, oneFamily.familyId)).toMatchObject({
      isMember: false,
    });
    expect(await missingRows(MISSING_MEMBERSHIPS_SQL, seeded.userIds)).toHaveLength(3);
    expect(await missingRows(MISSING_NAMES_SQL, seeded.userIds)).toHaveLength(3);
    expect(await missingRows(MISSING_TIME_ZONES_SQL, seeded.userIds)).toHaveLength(1);
  });

  it("restores membership, admin role, names and time zones after the sync", async () => {
    await runSyncMigrations();
    await deliver();

    expect(await planAccessOf(oneFamily.userId, oneFamily.familyId)).toMatchObject({
      isMember: true,
      isAdmin: true,
    });
    expect(await foodRowOf("family_membership", twoFamily.memberId)).toMatchObject({
      is_member: true,
      source_version: 3,
    });
    expect(await foodRowOf("family_member_role", twoFamily.memberId)).toMatchObject({
      is_admin: false,
    });
    expect(await foodRowOf("user_directory", twoFamily.memberId)).toMatchObject({
      display_name: "Cy",
    });
    expect(await foodRowOf("user_time_zone", twoFamily.adminId)).toMatchObject({
      time_zone: "Europe/Warsaw",
    });
    expect(await missingRows(MISSING_MEMBERSHIPS_SQL, seeded.userIds)).toEqual([]);
    expect(await missingRows(MISSING_NAMES_SQL, seeded.userIds)).toEqual([]);
    expect(await missingRows(MISSING_TIME_ZONES_SQL, seeded.userIds)).toEqual([]);
  });

  it("gives the same state when the sync is delivered twice", async () => {
    await runSyncMigrations();
    await deliver();
    const firstState = await foodRowOf("family_membership", twoFamily.adminId);

    await runSyncMigrations();
    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(await foodRowOf("family_membership", twoFamily.adminId)).toEqual(firstState);
    expect(await planAccessOf(twoFamily.adminId, twoFamily.familyId)).toMatchObject({
      isMember: true,
      isAdmin: true,
    });
  });

  it("applies the sync when the old subscribers already passed the earlier events", async () => {
    await publishMemberAdded(oneFamily.familyId, oneFamily.userId, 1);
    await deliver();

    await runSyncMigrations();
    await deliver();

    expect(await planAccessOf(oneFamily.userId, oneFamily.familyId)).toMatchObject({
      isMember: true,
      isAdmin: true,
    });
  });

  it("keeps a member removed after the snapshot removed", async () => {
    await publishMemberRemoved(twoFamily.familyId, twoFamily.memberId, 4);
    await deliver();

    await runSyncMigrations();
    await deliver();

    expect(await foodRowOf("family_membership", twoFamily.memberId)).toMatchObject({
      is_member: false,
      source_version: 4,
    });
  });

  it("keeps a newer name and time zone delivered before the sync", async () => {
    await publishRename(twoFamily.adminId, "Bea New", 3);
    await publishTimeZone(twoFamily.adminId, "Europe/London", 3);
    await deliver();

    await runSyncMigrations();
    await deliver();

    expect(await foodRowOf("user_directory", twoFamily.adminId)).toMatchObject({
      display_name: "Bea New",
      source_version: 3,
    });
    expect(await foodRowOf("user_time_zone", twoFamily.adminId)).toMatchObject({
      time_zone: "Europe/London",
      source_version: 3,
    });
  });

  it("keeps a promotion made after the snapshot when the snapshot is delivered again", async () => {
    await runSyncMigrations();
    await deliver();
    await publishRoleUpdate(twoFamily.familyId, twoFamily.memberId, "admin");
    await deliver();

    await resetNewSubscriberCursor("food-family-member-sync");
    await deliver();

    expect(await foodRowOf("family_member_role", twoFamily.memberId)).toMatchObject({
      is_admin: true,
    });
  });

  it("applies the sync over a membership stored as false at the same version", async () => {
    await db.admin.query(
      "INSERT INTO food.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 2, false)",
      [oneFamily.familyId, oneFamily.userId],
    );

    await runSyncMigrations();
    await deliver();

    expect(await foodRowOf("family_membership", oneFamily.userId)).toMatchObject({
      is_member: true,
      source_version: 2,
    });
  });

  it("leaves no dead letters and keeps applying later changes", async () => {
    await runSyncMigrations();
    await deliver();
    await publishMemberRemoved(oneFamily.familyId, oneFamily.userId, 3);

    await deliver();

    const { rows } = await db.admin.query("SELECT subscriber FROM outbox.dead_letter");
    expect(rows).toEqual([]);
    expect(await foodRowOf("family_membership", oneFamily.userId)).toMatchObject({
      is_member: false,
      source_version: 3,
    });
  });
});
