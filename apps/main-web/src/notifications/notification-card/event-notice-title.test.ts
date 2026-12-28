// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import type { CalendarEventDetails } from "../../calendar-events/event-details/types.js";
import { eventNoticeTitle } from "./event-notice-title.js";

const UTC = "UTC";
const WARSAW = "Europe/Warsaw";
const AUCKLAND = "Pacific/Auckland";
const NOW = new Date("2026-11-19T10:03:00Z");

const timedEvent = (startsAt: string, title = "Dentist"): CalendarEventDetails =>
  calendarEventSchema.parse({
    id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
    calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    title,
    location: null,
    description: null,
    isAllDay: false,
    startsAt,
    endsAt: startsAt,
    startDate: null,
    endDate: null,
    readOnly: false,
  });

const allDayEvent = (
  startDate: string,
  startsAt: string,
  title = "Holiday",
): CalendarEventDetails =>
  calendarEventSchema.parse({
    id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
    calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    title,
    location: null,
    description: null,
    isAllDay: true,
    startsAt,
    endsAt: startsAt,
    startDate,
    endDate: startDate,
    readOnly: false,
  });

describe("eventNoticeTitle", () => {
  it("names a timed event for today with its 24-hour time", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2026-11-19T14:30:00Z"), UTC)).toEqual({
      textId: "notifications.eventTitle.todayAt",
      values: { name: "Dentist", time: "14:30" },
    });
  });

  it("names a timed event for tomorrow", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2026-11-20T12:00:00Z"), UTC)).toEqual({
      textId: "notifications.eventTitle.tomorrowAt",
      values: { name: "Dentist", time: "12:00" },
    });
  });

  it("names a timed event for yesterday", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2026-11-18T08:05:00Z"), UTC)).toEqual({
      textId: "notifications.eventTitle.yesterdayAt",
      values: { name: "Dentist", time: "08:05" },
    });
  });

  it("names a timed event on another day of this year with a short date", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2026-12-05T09:00:00Z"), UTC)).toEqual({
      textId: "notifications.eventTitle.dateAt",
      values: { name: "Dentist", date: "5 Dec", time: "09:00" },
    });
  });

  it("adds the year to a date in another year", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2027-03-12T09:00:00Z"), UTC)).toEqual({
      textId: "notifications.eventTitle.dateAt",
      values: { name: "Dentist", date: "12 Mar 2027", time: "09:00" },
    });
  });

  it("names an all-day event by its day without a time", () => {
    expect(
      eventNoticeTitle(NOW, allDayEvent("2026-11-20", "2026-11-19T23:00:00Z"), AUCKLAND),
    ).toEqual({
      textId: "notifications.eventTitle.tomorrow",
      values: { name: "Holiday" },
    });
  });

  it("takes the day of an all-day event from its start date, not from the instant", () => {
    expect(
      eventNoticeTitle(NOW, allDayEvent("2026-11-19", "2026-11-19T23:00:00Z"), AUCKLAND),
    ).toEqual({
      textId: "notifications.eventTitle.today",
      values: { name: "Holiday" },
    });
  });

  it("places a timed event in the viewer's zone, so it can fall on the next day", () => {
    expect(eventNoticeTitle(NOW, timedEvent("2026-11-19T23:30:00Z"), WARSAW)).toEqual({
      textId: "notifications.eventTitle.tomorrowAt",
      values: { name: "Dentist", time: "00:30" },
    });
  });
});
