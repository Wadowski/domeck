// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventUpdatedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { CalendarEventRecord } from "../../types.js";
import { toCalendarEventPayload } from "./calendar-event-payload.js";

export const publishCalendarEventUpdated = (
  tx: ModuleTransaction,
  record: CalendarEventRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    calendarEventUpdatedV1,
    { familyId: record.familyId, userId: record.userId, sourceVersion: record.version },
    toCalendarEventPayload(record),
  );
