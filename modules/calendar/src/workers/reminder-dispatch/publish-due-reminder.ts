// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_MEAL_SUB_KEY, MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { publishCalendarReminderDue } from "../../events/event-reminders/publish-calendar-reminder-due.js";
import { publishMealReminderDue } from "../../events/event-reminders/publish-meal-reminder-due.js";
import { findSourceLinkOfEvent } from "../../infrastructure/source-links/find-source-link-of-event.js";
import type { EventReminderTarget } from "../../types.js";

export const publishDueReminder = async (
  tx: ModuleTransaction,
  { eventId, userId }: EventReminderTarget,
): Promise<void> => {
  const link = await findSourceLinkOfEvent(tx, eventId);
  if (link?.sourceType !== MEAL_PLAN_SOURCE_TYPE || link.plannedDate === null) {
    await publishCalendarReminderDue(tx, { eventId, userId });
    return;
  }
  await publishMealReminderDue(tx, {
    eventId,
    userId,
    itemId: link.sourceId,
    date: link.plannedDate,
    kind: link.subKey === MEAL_PLAN_MEAL_SUB_KEY ? "meal" : "prep",
    title: link.title,
  });
};
