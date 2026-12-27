// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270105000200_calendar_user_time_zone_sync";
const EVENT_TYPE = "user-time-zone-updated-v1";

describe("calendar user time zone sync migration", { timeout: 120_000 }, () => {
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

  it("publishes each time zone that was set, with its row version", async () => {
    const userId = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.user_time_zone (user_id, time_zone, version) VALUES ($1, 'Europe/Warsaw', 4)",
      [userId],
    );

    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query(
      "SELECT user_id, family_id, source_version, version, trace_id, payload FROM outbox.event WHERE type = $1 AND user_id = $2",
      [EVENT_TYPE, userId],
    );
    expect(rows).toEqual([
      {
        user_id: userId,
        family_id: null,
        source_version: "4",
        version: 1,
        trace_id: "user-time-zone-sync",
        payload: { userId, timeZone: "Europe/Warsaw" },
      },
    ]);
  });
});
