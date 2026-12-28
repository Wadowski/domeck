// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFolderStatus, FilesErrorTextId } from "../../files/types.js";

export type RenameFolderDialogProps = {
  readonly folderName: string;
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly rename: (name: string) => Promise<boolean>;
  readonly onClose: () => void;
};
