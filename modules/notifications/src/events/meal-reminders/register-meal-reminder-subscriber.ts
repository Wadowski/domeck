// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarMealReminderDueV1, calendarMealReminderWithdrawnV1 } from "@offgrid/contracts";
import {
  INBOX_SUBSCRIBER_PREFIX,
  MEAL_REMINDER_SUBSCRIPTION,
  NOTIFICATIONS_MODULE_NAME,
} from "../../constants.js";
import type {
  NotificationChannel,
  NotificationHub,
  NotificationsModuleContext,
} from "../../types.js";
import { withdrawMealNotices } from "./withdraw-meal-notices.js";
import { writeMealNotice } from "./write-meal-notice.js";

export const registerMealReminderSubscriber = (
  context: NotificationsModuleContext,
  channels: readonly NotificationChannel[],
  hub: NotificationHub,
): void => {
  context.eventBus.subscribeToEvents({
    name: `${INBOX_SUBSCRIBER_PREFIX}-${MEAL_REMINDER_SUBSCRIPTION}`,
    events: [calendarMealReminderDueV1, calendarMealReminderWithdrawnV1],
    runAs: NOTIFICATIONS_MODULE_NAME,
    handler: async (received) =>
      received.type === calendarMealReminderDueV1.name
        ? writeMealNotice(context.db, channels, context.logger, received)
        : withdrawMealNotices(context.db, hub, received.payload),
  });
};
