// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { MEAL_NOTICE_TYPE_BY_KIND } from "../../constants.js";
import type { MealNoticeKey } from "../../types.js";

export const deleteMealNotices = async (
  tx: ModuleTransaction,
  { userId, eventId }: MealNoticeKey,
): Promise<number> => {
  const { count } = await tx.notificationItem.deleteMany({
    where: {
      userId,
      type: { in: Object.values(MEAL_NOTICE_TYPE_BY_KIND) },
      data: { path: ["eventId"], equals: eventId },
    },
  });
  return count;
};
