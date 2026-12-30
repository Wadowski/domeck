// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { calendarMealReminderDueV1 } from "@domeck/contracts";
import type { ModuleDatabase } from "@domeck/db";
import type { EventOf } from "@domeck/event-bus";
import type { Logger } from "@domeck/observability";
import { MEAL_NOTICE_TYPE_BY_KIND } from "../../constants.js";
import type { NotificationChannel } from "../../types.js";
import { handleFactNotice } from "../handle-fact-notice.js";

export const writeMealNotice = (
  db: ModuleDatabase,
  channels: readonly NotificationChannel[],
  logger: Logger,
  { id, occurredAt, payload }: EventOf<typeof calendarMealReminderDueV1>,
): Promise<void> => {
  const { userId, kind, eventId, itemId, date, title } = payload;
  return handleFactNotice(db, channels, logger, {
    notificationId: id,
    userId,
    type: MEAL_NOTICE_TYPE_BY_KIND[kind],
    data: { eventId, itemId, date, title },
    createdAt: new Date(occurredAt),
  });
};
