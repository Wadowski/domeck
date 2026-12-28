// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderAncestorIds, toFolderIndex } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { touchFolderRow } from "../../infrastructure/folders/touch-folder-row.js";
import type { ListOwner } from "../../types.js";

export const lockFolderChains = async (
  tx: ModuleTransaction,
  owner: ListOwner,
  folderIds: readonly string[],
): Promise<string[]> => {
  const folders = toFolderIndex(await loadOwnerFolderRows(tx, owner));
  const chainIds = [
    ...new Set(
      folderIds.flatMap((folderId) => [folderId, ...folderAncestorIds(folders, folderId)]),
    ),
  ].sort();
  for (const folderId of chainIds) {
    await touchFolderRow(tx, folderId, owner);
  }
  return chainIds;
};
