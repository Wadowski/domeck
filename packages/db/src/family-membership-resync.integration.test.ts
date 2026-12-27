// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270105000000_family_membership_resync";

const seedFamily = (db: TestDatabase, familyId: string) =>
  db.admin.query("INSERT INTO family.family (family_id, name) VALUES ($1, 'Home')", [familyId]);

const seedMember = (db: TestDatabase, familyId: string, userId: string, role: string) =>
  db.admin.query(
    "INSERT INTO family.family_member (family_id, user_id, role) VALUES ($1, $2, $3)",
    [familyId, userId, role],
  );

const seedMembershipVersion = (
  db: TestDatabase,
  familyId: string,
  userId: string,
  sourceVersion: number,
) =>
  db.admin.query(
    "INSERT INTO family.membership_version (family_id, user_id, source_version) VALUES ($1, $2, $3)",
    [familyId, userId, sourceVersion],
  );

const readResentMemberships = async (db: TestDatabase) => {
  const { rows } = await db.admin.query<{
    familyId: string;
    userId: string | null;
    sourceVersion: number;
    payload: { userId: string; role: string };
  }>(
    `SELECT family_id AS "familyId", user_id AS "userId",
            source_version::int AS "sourceVersion", payload
       FROM outbox.event
      WHERE type = 'family-member-added-v1'`,
  );
  return rows;
};

const readMembershipVersion = async (db: TestDatabase, familyId: string, userId: string) => {
  const { rows } = await db.admin.query<{ source_version: number }>(
    "SELECT source_version FROM family.membership_version WHERE family_id = $1 AND user_id = $2",
    [familyId, userId],
  );
  return rows[0]?.source_version;
};

describe("family membership resync migration", { timeout: 120_000 }, () => {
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
    const events = await readResentMemberships(db);
    await db.migrator.query("ROLLBACK");

    expect(events).toEqual([]);
  });

  it("re-sends each current member at a bumped version with the current role, and nothing for a former member", async () => {
    const family = randomUUID();
    const admin = randomUUID();
    const member = randomUUID();
    const unversioned = randomUUID();
    const former = randomUUID();
    await seedFamily(db, family);
    await seedMember(db, family, admin, "admin");
    await seedMember(db, family, member, "member");
    await seedMember(db, family, unversioned, "member");
    await seedMembershipVersion(db, family, admin, 1);
    await seedMembershipVersion(db, family, member, 3);
    await seedMembershipVersion(db, family, former, 2);

    await applyMigration(db, MIGRATION_NAME);

    const resent = (await readResentMemberships(db)).filter((row) => row.familyId === family);
    expect(resent).toHaveLength(3);
    expect(resent).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourceVersion: 2,
          userId: null,
          payload: { userId: admin, role: "admin" },
        }),
        expect.objectContaining({
          sourceVersion: 4,
          userId: null,
          payload: { userId: member, role: "member" },
        }),
        expect.objectContaining({
          sourceVersion: 1,
          userId: null,
          payload: { userId: unversioned, role: "member" },
        }),
      ]),
    );
    expect(await readMembershipVersion(db, family, admin)).toBe(2);
    expect(await readMembershipVersion(db, family, member)).toBe(4);
    expect(await readMembershipVersion(db, family, former)).toBe(2);
  });
});
