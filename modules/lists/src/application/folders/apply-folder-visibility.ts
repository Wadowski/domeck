// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { collectFolderSubtree } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { isHiddenFolder } from "../../domain/folders/is-hidden-folder.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { findListsOfFolders } from "../../infrastructure/lists/find-lists-of-folders.js";
import type { ListFolderRow } from "../../types.js";
import { applyListFolderVisibility } from "./apply-list-folder-visibility.js";

export const applyFolderVisibility = async (
  tx: ModuleTransaction,
  ownerRows: readonly ListFolderRow[],
  rootFolderId: string,
): Promise<void> => {
  const folders = toFolderIndex(ownerRows);
  for (const folder of collectFolderSubtree(ownerRows, rootFolderId)) {
    const hidden = isHiddenFolder(folders, folder.folderId);
    for (const list of await findListsOfFolders(tx, [folder.folderId])) {
      await applyListFolderVisibility(tx, list, hidden);
    }
  }
};
