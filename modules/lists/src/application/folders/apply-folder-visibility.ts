// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { collectFolderSubtree, isFolderVisible, toFolderIndex } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { findListsOfFolders } from "../../infrastructure/lists/find-lists-of-folders.js";
import type { ListFolderRow } from "../../types.js";
import { applyListFolderVisibility } from "./apply-list-folder-visibility.js";

export const applyFolderVisibility = async (
  tx: ModuleTransaction,
  ownerRows: readonly ListFolderRow[],
  rootFolderId: string,
): Promise<void> => {
  const folders = toFolderIndex(ownerRows);
  const subtree = collectFolderSubtree(ownerRows, rootFolderId);
  const lists = await findListsOfFolders(
    tx,
    subtree.map((folder) => folder.folderId),
  );
  for (const folder of subtree) {
    const hidden = !isFolderVisible(folders, folder.folderId);
    for (const list of lists.filter((candidate) => candidate.folderId === folder.folderId)) {
      await applyListFolderVisibility(tx, list, hidden);
    }
  }
};
