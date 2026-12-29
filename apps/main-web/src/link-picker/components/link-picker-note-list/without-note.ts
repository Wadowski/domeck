// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EditableSharedNoteGroupRows } from "../../../notes/types.js";

export const withoutNote = (
  groups: readonly EditableSharedNoteGroupRows[],
  noteId: string | null,
): EditableSharedNoteGroupRows[] =>
  groups.flatMap((group) => {
    const rows = group.rows.filter((row) => row.id !== noteId);
    return rows.length === 0 ? [] : [{ ...group, rows }];
  });
