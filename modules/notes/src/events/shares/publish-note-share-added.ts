// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { NoteShareRecord } from "../../types.js";
import { toNoteShareAddedPayload } from "./to-note-share-added-payload.js";

export const publishNoteShareAdded = (
  tx: ModuleTransaction,
  share: NoteShareRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteShareAddedV1,
    { userId: share.ownerUserId, familyId: share.ownerFamilyId, sourceVersion: share.version },
    toNoteShareAddedPayload(share),
  );
