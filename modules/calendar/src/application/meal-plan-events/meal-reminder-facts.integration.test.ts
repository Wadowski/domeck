// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import type { MealPlanItemEventInput } from "../../types.js";
import { runReminderTick } from "../../workers/reminder-dispatch/run-reminder-tick.js";
import { updateCalendarEvent } from "../calendar-events/update-calendar-event.js";
import { createMealPlanCalendar } from "../calendars/create-meal-plan-calendar.js";
import { reconcileAllMealPlanEvents } from "./reconcile-all-meal-plan-events.js";
import { removeMealPlanItemEvents } from "./remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "./sync-meal-plan-item-event.js";

const mealVersionId = randomUUID();
const beforeEverything = new Date("2030-02-01T00:00:00Z");
const afterEverything = "2030-04-01T00:00:00Z";
const thaw = { position: 0, label: "Thaw fish", leadTimeMinutes: 120, durationMinutes: null };

describe("meal reminder facts", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  let userId: string;
  let itemId: string;

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event");
    userId = randomUUID();
    itemId = randomUUID();
    await db.db.$transaction((tx) => createMealPlanCalendar(tx, userId));
  });

  const sync = (overrides: Partial<MealPlanItemEventInput> = {}, now = beforeEverything) =>
    db.db.$transaction((tx) =>
      syncMealPlanItemEvent(
        tx,
        {
          userId,
          sourceVersion: 1,
          itemId,
          date: "2030-03-01",
          foodType: "dinner",
          startTime: "18:00",
          durationMinutes: 30,
          title: "Fish pie",
          prep: { mealVersionId, steps: [thaw] },
          ...overrides,
        },
        now,
      ),
    );

  const tick = (now = afterEverything) => runReminderTick(db.db, { now: new Date(now), batch: 50 });

  const factsOf = async (type: string) => {
    const { rows } = await db.admin.query<{ user_id: string; payload: Record<string, string> }>(
      "SELECT user_id, payload FROM outbox.event WHERE type = $1 ORDER BY sequence",
      [type],
    );
    return rows;
  };

  const dueFacts = () => factsOf("calendar-meal-reminder-due-v1");

  const withdrawnEventIds = async () =>
    (await factsOf("calendar-meal-reminder-withdrawn-v1")).map((row) => row.payload.eventId).sort();

  const eventIdOf = async (title: string) => {
    const { rows } = await db.admin.query<{ event_id: string }>(
      "SELECT event_id FROM calendar.calendar_event WHERE title = $1",
      [title],
    );
    return rows[0]?.event_id ?? "";
  };

  const mealEventId = () => eventIdOf("Dinner: Fish pie");
  const prepEventId = () => eventIdOf("Thaw fish for dinner: Fish pie");

  const patch = async (eventId: string, changes: Parameters<typeof updateCalendarEvent>[3]) =>
    updateCalendarEvent(db.db, userId, eventId, changes, beforeEverything);

  it("publishes a meal fact and a prep fact with the meal plan title and planned date", async () => {
    await sync();
    const meal = await mealEventId();
    const prep = await prepEventId();

    await tick();

    const facts = await dueFacts();
    expect(facts.map((fact) => fact.user_id)).toEqual([userId, userId]);
    expect(facts.map((fact) => fact.payload)).toEqual(
      expect.arrayContaining([
        {
          eventId: meal,
          userId,
          itemId,
          date: "2030-03-01",
          kind: "meal",
          title: "Dinner: Fish pie",
        },
        {
          eventId: prep,
          userId,
          itemId,
          date: "2030-03-01",
          kind: "prep",
          title: "Thaw fish for dinner: Fish pie",
        },
      ]),
    );
    expect(await factsOf("calendar-reminder-due-v1")).toEqual([]);
  });

  it("names the meal by its current title when it was renamed before the start", async () => {
    await sync({ prep: undefined });
    await sync({ sourceVersion: 2, prep: undefined, title: "Stew" });

    await tick();

    expect((await dueFacts()).map((fact) => fact.payload.title)).toEqual(["Dinner: Stew"]);
  });

  it("uses the meal plan title when the person renamed the calendar event", async () => {
    await sync({ prep: undefined });
    await patch(await mealEventId(), { title: "Date night" });

    await tick();

    expect((await dueFacts()).map((fact) => fact.payload.title)).toEqual(["Dinner: Fish pie"]);
  });

  it("publishes a calendar fact for a guest's own reminder", async () => {
    await sync({ prep: undefined });
    const eventId = await mealEventId();
    const guest = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.event_guest (event_id, guest_user_id, user_id) VALUES ($1, $2, $3)",
      [eventId, guest, userId],
    );
    await db.admin.query(
      "INSERT INTO calendar.event_reminder (reminder_id, event_id, user_id, remind_at, offset_minutes) VALUES ($1, $2, $3, '2030-03-01T17:00:00Z', 60)",
      [randomUUID(), eventId, guest],
    );

    await tick();

    expect((await factsOf("calendar-reminder-due-v1")).map((fact) => fact.user_id)).toEqual([
      guest,
    ]);
    expect((await dueFacts()).map((fact) => fact.user_id)).toEqual([userId]);
  });

  it("sets no reminder for a meal that has already started", async () => {
    await sync({ prep: undefined }, new Date(afterEverything));

    expect(await tick()).toBe(0);
    expect(await dueFacts()).toEqual([]);
  });

  it("keeps a removed reminder removed after a plan update and a reconcile", async () => {
    await sync({ prep: undefined });
    await patch(await mealEventId(), { reminderOffsetsMinutes: [] });

    await sync({ sourceVersion: 2, prep: undefined, startTime: "19:00" });
    await reconcileAllMealPlanEvents(db.db, beforeEverything);

    expect(await tick()).toBe(0);
  });

  const startRemindersOf = async (eventId: string) => {
    const { rows } = await db.admin.query<{
      offset_minutes: number;
      remind_at: Date;
      skipped_at: Date | null;
    }>(
      "SELECT offset_minutes, remind_at, skipped_at FROM calendar.event_reminder WHERE event_id = $1",
      [eventId],
    );
    return rows;
  };

  const deleteAndReconcile = async (now: Date) => {
    await sync({ prep: undefined });
    const deleted = await mealEventId();
    await db.admin.query("DELETE FROM calendar.event_reminder WHERE event_id = $1", [deleted]);
    await db.admin.query("DELETE FROM calendar.calendar_event WHERE event_id = $1", [deleted]);
    expect(await startRemindersOf(deleted)).toEqual([]);
    expect(await reconcileAllMealPlanEvents(db.db, now)).toBe(1);
    const recreated = await mealEventId();
    expect(recreated).not.toBe(deleted);
    return startRemindersOf(recreated);
  };

  it("recreates a deleted meal event with a start reminder", async () => {
    expect(await deleteAndReconcile(beforeEverything)).toEqual([
      { offset_minutes: 0, remind_at: new Date("2030-03-01T18:00:00Z"), skipped_at: null },
    ]);
  });

  it("skips the start reminder of a recreated meal event that has already started", async () => {
    const now = new Date(afterEverything);

    expect(await deleteAndReconcile(now)).toEqual([
      { offset_minutes: 0, remind_at: new Date("2030-03-01T18:00:00Z"), skipped_at: now },
    ]);
    expect(await tick()).toBe(0);
  });

  it("withdraws nothing when an unchanged item is published again", async () => {
    await sync();
    await sync({ sourceVersion: 2 });

    expect(await withdrawnEventIds()).toEqual([]);
  });

  it("withdraws both events when the meal time changes", async () => {
    await sync();
    const eventIds = [await mealEventId(), await prepEventId()].sort();

    await sync({ sourceVersion: 2, startTime: "19:00" });

    expect(await withdrawnEventIds()).toEqual(eventIds);
  });

  it("withdraws a meal whose planned date changes while its time was moved by hand", async () => {
    await sync({ prep: undefined });
    const eventId = await mealEventId();
    await patch(eventId, {
      startsAt: "2030-03-01T19:30:00.000Z",
      endsAt: "2030-03-01T20:00:00.000Z",
    });
    await db.admin.query("TRUNCATE outbox.event");

    await sync({ sourceVersion: 2, prep: undefined, date: "2030-03-04" });

    expect(await withdrawnEventIds()).toEqual([eventId]);
  });

  it("withdraws a meal event that the person moves in the calendar", async () => {
    await sync({ prep: undefined });
    const eventId = await mealEventId();

    await patch(eventId, {
      startsAt: "2030-03-01T19:30:00.000Z",
      endsAt: "2030-03-01T20:00:00.000Z",
    });

    expect(await withdrawnEventIds()).toEqual([eventId]);
  });

  it("withdraws a dropped prep step", async () => {
    await sync();
    const eventId = await prepEventId();

    await sync({ sourceVersion: 2, prep: { mealVersionId, steps: [] } });

    expect(await withdrawnEventIds()).toEqual([eventId]);
  });

  it("withdraws every event of a removed or unassigned meal and reminds no more", async () => {
    await sync();
    const eventIds = [await mealEventId(), await prepEventId()].sort();

    await db.db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));

    expect(await withdrawnEventIds()).toEqual(eventIds);
    expect(await tick()).toBe(0);
  });
});
