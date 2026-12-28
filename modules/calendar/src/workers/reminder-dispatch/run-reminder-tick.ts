// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleDatabase } from "@offgrid/db";
import { claimDueReminders } from "../../infrastructure/reminders/claim-due-reminders.js";
import { publishDueReminder } from "./publish-due-reminder.js";

interface ReminderTickOptions {
  readonly now: Date;
  readonly batch: number;
}

export const runReminderTick = (
  db: ModuleDatabase,
  options: ReminderTickOptions,
): Promise<number> =>
  db.$transaction(async (tx) => {
    const claimed = await claimDueReminders(tx, options.now, options.batch);
    for (const reminder of claimed) {
      await withUserContext(tx, reminder.userId);
      await publishDueReminder(tx, reminder);
    }
    return claimed.length;
  });
