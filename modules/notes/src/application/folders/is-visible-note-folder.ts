// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { isFolderVisible, toFolderIndex } from "@offgrid/contracts";

export const isVisibleNoteFolder = async (
  tx: ModuleTransaction,
  folderId: string,
): Promise<boolean> => {
  const folder = await findFolderRow(tx, folderId);
  if (folder === null) {
    return false;
  }
  const folders = toFolderIndex(await loadOwnerFolderRows(tx, folderOwner(folder)));
  return isFolderVisible(folders, folderId);
};
