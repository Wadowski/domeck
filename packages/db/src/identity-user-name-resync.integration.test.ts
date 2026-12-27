// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270105000100_identity_user_name_resync";

const seedAccount = (
  db: TestDatabase,
  userId: string,
  displayName: string,
  displayNameVersion: number,
  status: "active" | "disabled",
) =>
  db.admin.query(
    `INSERT INTO identity.user_account (user_id, email, display_name, instance_role, status, display_name_version)
     VALUES ($1, $2, $3, 'user', $4, $5)`,
    [userId, `${userId}@example.test`, displayName, status, displayNameVersion],
  );

const readResentNames = async (db: TestDatabase) => {
  const { rows } = await db.admin.query<{
    userId: string;
    sourceVersion: number;
    familyId: string | null;
    payload: { userId: string; displayName: string };
  }>(
    `SELECT user_id AS "userId", source_version::int AS "sourceVersion",
            family_id AS "familyId", payload
       FROM outbox.event
      WHERE type = 'user-profile-updated-v1'`,
  );
  return rows;
};

const readAccounts = async (db: TestDatabase) => {
  const { rows } = await db.admin.query<{
    user_id: string;
    display_name: string;
    display_name_version: number;
    status: string;
  }>(
    "SELECT user_id, display_name, display_name_version, status FROM identity.user_account ORDER BY user_id",
  );
  return rows;
};

describe("identity user name resync migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase({ migrate: false });
    await applyMigrationsBefore(db, MIGRATION_NAME);
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("publishes nothing on an empty database", async () => {
    await db.migrator.query("BEGIN");
    await applyMigration(db, MIGRATION_NAME);
    const events = await readResentNames(db);
    await db.migrator.query("ROLLBACK");

    expect(events).toEqual([]);
  });

  it("re-sends the current name of every account at its current version, disabled accounts included", async () => {
    const renamed = randomUUID();
    const original = randomUUID();
    const disabled = randomUUID();
    await seedAccount(db, renamed, "Anna Smith", 3, "active");
    await seedAccount(db, original, "Ben", 1, "active");
    await seedAccount(db, disabled, "Cara", 2, "disabled");
    const accountsBefore = await readAccounts(db);

    await applyMigration(db, MIGRATION_NAME);

    const resent = await readResentNames(db);
    expect(resent).toHaveLength(3);
    expect(resent).toEqual(
      expect.arrayContaining([
        {
          userId: renamed,
          sourceVersion: 3,
          familyId: null,
          payload: { userId: renamed, displayName: "Anna Smith" },
        },
        {
          userId: original,
          sourceVersion: 1,
          familyId: null,
          payload: { userId: original, displayName: "Ben" },
        },
        {
          userId: disabled,
          sourceVersion: 2,
          familyId: null,
          payload: { userId: disabled, displayName: "Cara" },
        },
      ]),
    );
    expect(await readAccounts(db)).toEqual(accountsBefore);
  });
});
