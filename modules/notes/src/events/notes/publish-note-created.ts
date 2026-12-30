// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteCreatedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { NoteRecord } from "../../types.js";
import { toNoteEventPayload } from "./to-note-event-payload.js";

export const publishNoteCreated = (tx: ModuleTransaction, note: NoteRecord): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteCreatedV1,
    {
      userId: note.ownerUserId,
      familyId: note.ownerFamilyId,
      sourceVersion: note.version,
    },
    toNoteEventPayload(note),
  );
