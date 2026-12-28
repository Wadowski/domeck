// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import type { OwnedListFolder } from "../../types.js";
import { toFolderIndex } from "@offgrid/contracts";

export const loadOwnedFolder = async (
  tx: ModuleTransaction,
  folderId: string,
): Promise<OwnedListFolder | null> => {
  const target = await findFolderRow(tx, folderId);
  if (target === null) {
    return null;
  }
  const folders = toFolderIndex(await loadOwnerFolderRows(tx, folderOwner(target)));
  return { target, folders };
};
