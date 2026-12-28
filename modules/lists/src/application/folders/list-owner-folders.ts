// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isListedFolder } from "../../domain/folders/is-listed-folder.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { countListsByFolder } from "../../infrastructure/folders/count-lists-by-folder.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toListFolderRecord } from "../../infrastructure/folders/to-list-folder-record.js";
import type { ListFolderRecord, ListOwner } from "../../types.js";

export const listOwnerFolders = async (
  tx: ModuleTransaction,
  owner: ListOwner,
  trashed: boolean,
): Promise<ListFolderRecord[]> => {
  const rows = await loadOwnerFolderRows(tx, owner);
  const folders = toFolderIndex(rows);
  const listedRows = rows.filter((row) => isListedFolder(folders, row, trashed));
  const counts = await countListsByFolder(
    tx,
    listedRows.map((row) => row.folderId),
  );
  return listedRows.map((row) => toListFolderRecord(row, counts.get(row.folderId) ?? 0));
};
