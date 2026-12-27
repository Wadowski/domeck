// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { calendarDateSchema } from "./calendar-date-schema.js";
import { EVENT_TITLE_MAX_LENGTH } from "./constants.js";
import { defineEvent } from "./define-event.js";
import { uuidSchema } from "./uuid-schema.js";

export const calendarMealReminderDueV1 = defineEvent({
  name: "calendar-meal-reminder-due-v1",
  version: 1,
  schema: z.strictObject({
    eventId: uuidSchema,
    userId: uuidSchema,
    itemId: uuidSchema,
    date: calendarDateSchema(),
    kind: z.enum(["meal", "prep"]),
    title: z.string().min(1).max(EVENT_TITLE_MAX_LENGTH),
  }),
});
