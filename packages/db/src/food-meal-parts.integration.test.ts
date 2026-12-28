// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const insertMeal = async (client: Client, title: string) => {
  const mealId = randomUUID();
  const versionId = randomUUID();
  await client.query("BEGIN");
  try {
    await client.query(
      `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
       VALUES ($1, $2, $3, 'porridge')`,
      [mealId, randomUUID(), versionId],
    );
    await client.query(
      `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
       VALUES ($1, $2, 1, $3, 2)`,
      [versionId, mealId, title],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
  return { mealId, versionId };
};

describe("food meal parts migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  const insertPart = (
    versionId: string,
    partMealId: string,
    values: { sortOrder?: number; servings?: number } = {},
  ) =>
    app.query(
      `INSERT INTO food.meal_version_part (meal_version_id, sort_order, part_meal_id, servings)
       VALUES ($1, $2, $3, $4)`,
      [versionId, values.sortOrder ?? 0, partMealId, values.servings ?? 1],
    );

  it("keeps the part table in the shared scope and the lock table in the instance scope", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname IN ('meal_version_part', 'meal_link_lock')
        ORDER BY c.relname`,
    );
    expect(rows).toEqual([
      { name: "meal_link_lock", comment: "offgrid:scope=instance" },
      { name: "meal_version_part", comment: "offgrid:scope=shared" },
    ]);
  });

  it("stores a part with its position and servings", async () => {
    const parent = await insertMeal(app, "Pasta night");
    const child = await insertMeal(app, "Tomato sauce");

    await insertPart(parent.versionId, child.mealId, { servings: 3 });

    const { rows } = await app.query(
      `SELECT sort_order, part_meal_id, servings FROM food.meal_version_part
        WHERE meal_version_id = $1`,
      [parent.versionId],
    );
    expect(rows).toEqual([{ sort_order: 0, part_meal_id: child.mealId, servings: 3 }]);
  });

  it.each([
    ["zero servings", { servings: 0 }],
    ["servings over 1000", { servings: 1001 }],
    ["a negative sort order", { sortOrder: -1 }],
  ])("refuses a part with %s", async (_label, values) => {
    const parent = await insertMeal(app, "Pasta night");
    const child = await insertMeal(app, "Tomato sauce");

    await expect(insertPart(parent.versionId, child.mealId, values)).rejects.toThrow(
      /check constraint/,
    );
  });

  it("refuses the same meal as a part twice", async () => {
    const parent = await insertMeal(app, "Pasta night");
    const child = await insertMeal(app, "Tomato sauce");
    await insertPart(parent.versionId, child.mealId, { sortOrder: 0 });

    await expect(insertPart(parent.versionId, child.mealId, { sortOrder: 1 })).rejects.toThrow(
      /duplicate key/,
    );
  });

  it("refuses two parts at the same position", async () => {
    const parent = await insertMeal(app, "Pasta night");
    const first = await insertMeal(app, "Tomato sauce");
    const second = await insertMeal(app, "Pesto");
    await insertPart(parent.versionId, first.mealId, { sortOrder: 0 });

    await expect(insertPart(parent.versionId, second.mealId, { sortOrder: 0 })).rejects.toThrow(
      /duplicate key/,
    );
  });

  it("refuses a part for an unknown version or an unknown meal", async () => {
    const child = await insertMeal(app, "Tomato sauce");

    await expect(insertPart(randomUUID(), child.mealId)).rejects.toThrow(/foreign key/);
    await expect(
      insertPart((await insertMeal(app, "Pasta night")).versionId, randomUUID()),
    ).rejects.toThrow(/foreign key/);
  });

  it("refuses the app role to update or delete parts", async () => {
    const parent = await insertMeal(app, "Pasta night");
    const child = await insertMeal(app, "Tomato sauce");
    await insertPart(parent.versionId, child.mealId);

    await expect(app.query("DELETE FROM food.meal_version_part")).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      app.query("UPDATE food.meal_version_part SET servings = servings + 1"),
    ).rejects.toThrow(/permission denied/);
  });

  it("starts with one lock row that the app role can update", async () => {
    const { rows: before } = await app.query("SELECT lock_key, revision FROM food.meal_link_lock");
    expect(before).toEqual([{ lock_key: "instance", revision: "0" }]);

    await app.query(
      "UPDATE food.meal_link_lock SET revision = revision + 1 WHERE lock_key = 'instance'",
    );

    const { rows: after } = await app.query(
      "SELECT revision FROM food.meal_link_lock WHERE lock_key = 'instance'",
    );
    expect(after).toEqual([{ revision: "1" }]);
  });

  it("refuses a second lock row", async () => {
    await expect(
      app.query("INSERT INTO food.meal_link_lock (lock_key) VALUES ('other')"),
    ).rejects.toThrow(/check constraint/);
  });
});
