// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RenameFolderDialog as SharedRenameFolderDialog } from "../../../../forms/rename-folder-dialog/rename-folder-dialog.js";
import { useRenameNoteFolder } from "../../../../notes/use-rename-note-folder.js";
import type { RenameFolderDialogProps } from "./types.js";

const noop = (): void => undefined;

export const RenameFolderDialog = ({ folder, owner, onClose }: RenameFolderDialogProps) => {
  const { status, errorTextId, rename } = useRenameNoteFolder(owner, noop);

  return (
    <SharedRenameFolderDialog
      folderName={folder.name}
      status={status}
      errorTextId={errorTextId}
      rename={(name) => rename(folder.id, name)}
      onClose={onClose}
    />
  );
};
