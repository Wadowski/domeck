// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolder } from "../../../types.js";

export type ListFolderActionsMenuProps = {
  readonly folder: ListFolder;
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly canAddSubfolder: boolean;
};

export type ListFolderDialog = "newSubfolder" | "rename" | "delete";
