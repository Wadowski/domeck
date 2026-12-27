// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleDatabase } from "@offgrid/db";
import { NOTIFICATIONS_CHANGED_SIGNAL } from "../../constants.js";
import { deleteMealNotices } from "../../infrastructure/inbox/delete-meal-notices.js";
import type { MealNoticeKey, NotificationHub } from "../../types.js";

export const withdrawMealNotices = async (
  db: ModuleDatabase,
  hub: NotificationHub,
  key: MealNoticeKey,
): Promise<void> => {
  const deleted = await db.$transaction(async (tx) => {
    await withUserContext(tx, key.userId);
    return deleteMealNotices(tx, key);
  });
  if (deleted > 0) {
    hub.publishSignal(key.userId, NOTIFICATIONS_CHANGED_SIGNAL);
  }
};
