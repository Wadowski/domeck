// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FolderDestination, NoteOwner } from "../../../../../../notes/types.js";

export type FolderDestinationProps = {
  readonly destination: FolderDestination;
  readonly chosenOwner: NoteOwner;
  readonly parentName: string | null;
  readonly disabled: boolean;
  readonly onOwnerChange: (owner: NoteOwner) => void;
};
