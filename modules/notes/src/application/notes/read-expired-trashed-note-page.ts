// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@domeck/db";
import { withNotesTrashPurgeContext } from "@domeck/db";
import { findExpiredTrashedNoteRows } from "../../infrastructure/notes/find-expired-trashed-note-rows.js";
import type { NoteRow, NoteTrashCursor } from "../../types.js";

export const readExpiredTrashedNotePage = (
  db: ModuleDatabase,
  cutoff: Date,
  after: NoteTrashCursor | null,
  take: number,
): Promise<NoteRow[]> =>
  db.$transaction(async (tx) => {
    await withNotesTrashPurgeContext(tx);
    return findExpiredTrashedNoteRows(tx, cutoff, after, take);
  });
