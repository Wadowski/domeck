// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270105000100_identity_user_profile_sync";
const EVENT_TYPE = "user-profile-synced-v1";

describe("identity user profile sync migration", { timeout: 120_000 }, () => {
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

  it("publishes every account, disabled ones included, with its display name version", async () => {
    const activeId = randomUUID();
    const disabledId = randomUUID();
    await db.admin.query(
      `INSERT INTO identity.user_account (user_id, email, display_name, instance_role, status, display_name_version)
       VALUES ($1, $2, 'Ada', 'user', 'active', 3), ($3, $4, 'Grace', 'user', 'disabled', 1)`,
      [activeId, `${activeId}@example.com`, disabledId, `${disabledId}@example.com`],
    );

    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query(
      "SELECT user_id, source_version, version, family_id, trace_id, payload FROM outbox.event WHERE type = $1 AND user_id IN ($2, $3) ORDER BY source_version",
      [EVENT_TYPE, activeId, disabledId],
    );
    expect(rows).toEqual([
      {
        user_id: disabledId,
        source_version: "1",
        version: 1,
        family_id: null,
        trace_id: "user-profile-sync",
        payload: { userId: disabledId, displayName: "Grace" },
      },
      {
        user_id: activeId,
        source_version: "3",
        version: 1,
        family_id: null,
        trace_id: "user-profile-sync",
        payload: { userId: activeId, displayName: "Ada" },
      },
    ]);
  });
});
