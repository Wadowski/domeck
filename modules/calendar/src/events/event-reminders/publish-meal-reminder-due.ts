// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarMealReminderDueV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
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
