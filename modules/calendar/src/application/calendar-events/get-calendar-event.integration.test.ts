// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { inviteEventGuest } from "../event-guests/invite-event-guest.js";
import { removeEventGuest } from "../event-guests/remove-event-guest.js";
import { removeCalendarEvent } from "./remove-calendar-event.js";
import { updateCalendarEvent } from "./update-calendar-event.js";
import { getCalendarEvent } from "./get-calendar-event.js";

describe("getCalendarEvent for a notice reader", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  const host = randomUUID();
  const guest = randomUUID();
  const familyId = randomUUID();
  const personalCalendarId = randomUUID();
  const familyCalendarId = randomUUID();
  const personalEventId = randomUUID();
  const familyEventId = randomUUID();
  const now = new Date("2026-11-19T09:00:00Z");

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event");
    await db.admin.query(
      "INSERT INTO calendar.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true), ($1, $3, 1, true)",
      [familyId, host, guest],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, user_id, name, color) VALUES ($1, $2, 'Work', 'blue')",
      [personalCalendarId, host],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, family_id, name, color) VALUES ($1, $2, 'Kitchen', 'teal')",
      [familyCalendarId, familyId],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar_event (event_id, calendar_id, user_id, title, starts_at, ends_at) VALUES ($1, $2, $3, 'Review', '2026-11-20T10:00:00Z', '2026-11-20T11:00:00Z')",
      [personalEventId, personalCalendarId, host],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar_event (event_id, calendar_id, family_id, title, starts_at, ends_at) VALUES ($1, $2, $3, 'Dinner', '2026-11-20T18:00:00Z', '2026-11-20T19:00:00Z')",
      [familyEventId, familyCalendarId, familyId],
    );
  });

  it("shows the guest the current title and start after the host changes the event", async () => {
    await inviteEventGuest(db.db, host, personalEventId, guest);

    await updateCalendarEvent(
      db.db,
      host,
      personalEventId,
      {
        title: "Review, moved",
        startsAt: "2026-11-20T12:00:00Z",
        endsAt: "2026-11-20T13:00:00Z",
      },
      now,
    );

    const result = await getCalendarEvent(db.db, guest, personalEventId);
    expect(result.outcome).toBe("found");
    if (result.outcome !== "found") {
      return;
    }
    expect(result.value.title).toBe("Review, moved");
    expect(result.value.startsAt).toEqual(new Date("2026-11-20T12:00:00Z"));
  });

  it("answers not-found for a guest whose invitation was removed", async () => {
    await inviteEventGuest(db.db, host, personalEventId, guest);
    expect((await getCalendarEvent(db.db, guest, personalEventId)).outcome).toBe("found");

    await removeEventGuest(db.db, host, personalEventId, guest);

    expect(await getCalendarEvent(db.db, guest, personalEventId)).toEqual({
      outcome: "not-found",
    });
  });

  it("answers not-found for a guest once the event is removed", async () => {
    await inviteEventGuest(db.db, host, personalEventId, guest);

    await removeCalendarEvent(db.db, host, personalEventId);

    expect(await getCalendarEvent(db.db, guest, personalEventId)).toEqual({
      outcome: "not-found",
    });
  });

  it("answers not-found for a family member who has left the family", async () => {
    expect((await getCalendarEvent(db.db, guest, familyEventId)).outcome).toBe("found");

    await db.admin.query(
      "UPDATE calendar.family_membership SET is_member = false WHERE family_id = $1 AND user_id = $2",
      [familyId, guest],
    );

    expect(await getCalendarEvent(db.db, guest, familyEventId)).toEqual({
      outcome: "not-found",
    });
  });
});
