// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270105000000_family_member_sync";
const EVENT_TYPE = "family-member-synced-v1";

describe("family member sync migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase({ migrate: false });
    await applyMigrationsBefore(db, MIGRATION_NAME);
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("publishes nothing on an empty database", async () => {
    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query("SELECT 1 FROM outbox.event WHERE type = $1", [
      EVENT_TYPE,
    ]);
    expect(rows).toEqual([]);
  });

  it("publishes one snapshot per current member with the membership version and role", async () => {
    const familyId = randomUUID();
    const adminId = randomUUID();
    const memberId = randomUUID();
    const removedId = randomUUID();
    await db.admin.query("INSERT INTO family.family (family_id, name) VALUES ($1, 'Sync family')", [
      familyId,
    ]);
    await db.admin.query(
      "INSERT INTO family.family_member (family_id, user_id, role) VALUES ($1, $2, 'admin'), ($1, $3, 'member')",
      [familyId, adminId, memberId],
    );
    await db.admin.query(
      "INSERT INTO family.membership_version (family_id, user_id, source_version) VALUES ($1, $2, 2), ($1, $3, 3), ($1, $4, 4)",
      [familyId, adminId, memberId, removedId],
    );

    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query(
      "SELECT family_id, user_id, source_version, version, trace_id, payload FROM outbox.event WHERE type = $1 AND family_id = $2 ORDER BY source_version",
      [EVENT_TYPE, familyId],
    );
    expect(rows).toEqual([
      {
        family_id: familyId,
        user_id: null,
        source_version: "2",
        version: 1,
        trace_id: "family-member-sync",
        payload: { userId: adminId, role: "admin" },
      },
      {
        family_id: familyId,
        user_id: null,
        source_version: "3",
        version: 1,
        trace_id: "family-member-sync",
        payload: { userId: memberId, role: "member" },
      },
    ]);
  });
});
