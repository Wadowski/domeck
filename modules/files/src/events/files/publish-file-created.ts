// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileCreatedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { FileEventInput } from "../../types.js";
import { toFileEventPayload } from "./to-file-event-payload.js";

export const publishFileCreated = (tx: ModuleTransaction, input: FileEventInput): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    fileCreatedV1,
    {
      userId: input.owner.userId,
      familyId: input.owner.familyId,
      sourceVersion: input.file.version,
    },
    toFileEventPayload(input),
  );
