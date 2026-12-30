// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCreatedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { ListRecord } from "../types.js";
import { toListCreatedPayload } from "./to-list-created-payload.js";

export const publishListCreated = (tx: ModuleTransaction, list: ListRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listCreatedV1,
    {
      userId: list.ownerUserId,
      familyId: list.ownerFamilyId,
      sourceVersion: list.version,
    },
    toListCreatedPayload(list),
  );
