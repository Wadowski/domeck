// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listUpdatedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { ListRecord } from "../types.js";
import { toListUpdatedPayload } from "./to-list-updated-payload.js";

export const publishListUpdated = (tx: ModuleTransaction, list: ListRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listUpdatedV1,
    {
      userId: list.ownerUserId,
      familyId: list.ownerFamilyId,
      sourceVersion: list.version,
    },
    toListUpdatedPayload(list),
  );
