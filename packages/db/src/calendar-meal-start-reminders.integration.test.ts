// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270106000000_calendar_meal_start_reminders";
const UPCOMING = "2099-03-01T18:00:00.000Z";
const PAST = "2020-03-01T18:00:00.000Z";

const seedLinkedEvent = async (
  db: TestDatabase,
  event: { calendarId: string; userId: string; subKey: string; startsAt: string },
): Promise<string> => {
  const eventId = randomUUID();
  await db.admin.query(
    `INSERT INTO calendar.calendar_event (event_id, calendar_id, user_id, title, starts_at, ends_at)
     VALUES ($1, $2, $3, 'Dinner: Stew', $4::timestamptz, $4::timestamptz + interval '30 minutes')`,
    [eventId, event.calendarId, event.userId, event.startsAt],
  );
  await db.admin.query(
    `INSERT INTO calendar.source_link
       (source_type, source_id, sub_key, user_id, event_id, calendar_id, title, starts_at, ends_at, source_version)
     VALUES ('food-meal-plan-item', $1, $2, $3, $4, $5, 'Dinner: Stew', $6::timestamptz, $6::timestamptz + interval '30 minutes', 1)`,
    [randomUUID(), event.subKey, event.userId, eventId, event.calendarId, event.startsAt],
  );
  return eventId;
};

describe("calendar meal start reminders migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase({ migrate: false });
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("adds one start reminder to each upcoming meal event only", async () => {
    await applyMigrationsBefore(db, MIGRATION_NAME);
    const userId = randomUUID();
    const calendarId = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, user_id, name, color) VALUES ($1, $2, 'Meal plan', 'green')",
      [calendarId, userId],
    );
    const seed = (subKey: string, startsAt: string) =>
      seedLinkedEvent(db, { calendarId, userId, subKey, startsAt });
    const upcomingMeal = await seed("meal", UPCOMING);
    await seed("meal", PAST);
    await seed("prep:version:0", UPCOMING);

    await applyMigration(db, MIGRATION_NAME);
    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query<{
      event_id: string;
      user_id: string;
      remind_at: Date;
      offset_minutes: number;
    }>("SELECT event_id, user_id, remind_at, offset_minutes FROM calendar.event_reminder");
    expect(rows).toEqual([
      { event_id: upcomingMeal, user_id: userId, remind_at: new Date(UPCOMING), offset_minutes: 0 },
    ]);
  });
});
