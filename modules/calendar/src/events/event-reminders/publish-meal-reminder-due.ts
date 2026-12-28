// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarMealReminderDueV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealReminderDue } from "../../types.js";

export const publishMealReminderDue = (
  tx: ModuleTransaction,
  reminder: MealReminderDue,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    calendarMealReminderDueV1,
    { familyId: null, userId: reminder.userId },
    reminder,
  );
