// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarEventDetails } from "../../calendar-events/event-details/types.js";
import { zonedMomentOf } from "../../calendar-views/time-format.js";
import { formatClockTime24h } from "../format-clock-time-24h.js";
import { formatShortDate } from "../format-short-date.js";
import { isOtherYear } from "../is-other-year.js";
import type { NotificationText, NotificationTextValues } from "../types.js";
import { eventDayOf } from "./event-day-of.js";

const eventDateKey = (event: CalendarEventDetails, timeZone: string): string =>
  event.isAllDay && event.startDate !== null
    ? event.startDate
    : zonedMomentOf(event.startsAt, timeZone).date;

export const eventNoticeTitle = (
  now: Date,
  event: CalendarEventDetails,
  timeZone: string,
): NotificationText => {
  const dateKey = eventDateKey(event, timeZone);
  const todayKey = zonedMomentOf(now, timeZone).date;
  const day = eventDayOf(dateKey, todayKey);
  const timed = !event.isAllDay;
  const values: NotificationTextValues = {
    name: event.title,
    ...(timed ? { time: formatClockTime24h(event.startsAt, timeZone) } : {}),
    ...(day === "date" ? { date: formatShortDate(dateKey, isOtherYear(dateKey, todayKey)) } : {}),
  };
  return {
    textId: timed
      ? (`notifications.eventTitle.${day}At` as const)
      : (`notifications.eventTitle.${day}` as const),
    values,
  };
};
