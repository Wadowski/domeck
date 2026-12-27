// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesFamily, NoteOwner } from "../../../../../../../../notes/types.js";

export type DestinationFieldProps = {
  readonly families: readonly NotesFamily[];
  readonly chosenOwner: NoteOwner;
  readonly parentName: string | null;
  readonly disabled: boolean;
  readonly onOwnerChange: (owner: NoteOwner) => void;
};
