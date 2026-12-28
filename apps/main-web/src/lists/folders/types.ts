// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFolderStatus, FilesErrorTextId } from "../../files/types.js";

export type ListFolderDialogTarget = {
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly parent: { readonly id: string; readonly name: string } | null;
};

export type ListFolderCreateState = {
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly create: (name: string) => Promise<boolean>;
};

export type ListFolderRenameState = {
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly rename: (folderId: string, name: string) => Promise<boolean>;
};

export type ListFolderDeleteStatus = "idle" | "saving" | "failed";

export type ListFolderDeleteState = {
  readonly status: ListFolderDeleteStatus;
  readonly remove: (folderId: string) => Promise<boolean>;
};

export type ListMoveStatus = "idle" | "saving" | "failed";
