// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarMealReminderWithdrawnV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { EventReminderTarget } from "../../types.js";

export const publishMealReminderWithdrawn = (
  tx: ModuleTransaction,
  { eventId, userId }: EventReminderTarget,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    calendarMealReminderWithdrawnV1,
    { familyId: null, userId },
    { eventId, userId },
  );
