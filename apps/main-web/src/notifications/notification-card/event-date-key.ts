// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarEventDetails } from "../../calendar-events/event-details/types.js";
import { zonedMomentOf } from "../../calendar-views/time-format.js";

export const eventDateKey = (event: CalendarEventDetails, timeZone: string): string =>
  event.isAllDay && event.startDate !== null
    ? event.startDate
    : zonedMomentOf(event.startsAt, timeZone).date;
