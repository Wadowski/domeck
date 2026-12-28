// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { isHiddenFolder } from "../../domain/folders/is-hidden-folder.js";
import { isSameOwner } from "../../domain/folders/is-same-owner.js";
import type { ListOwner } from "../../types.js";
import { loadOwnedFolder } from "./load-owned-folder.js";

export const isPlaceableFolder = async (
  tx: ModuleTransaction,
  owner: ListOwner,
  folderId: string | null,
): Promise<boolean> => {
  if (folderId === null) {
    return true;
  }
  const folder = await loadOwnedFolder(tx, folderId);
  return (
    folder !== null &&
    isSameOwner(folderOwner(folder.target), owner) &&
    !isHiddenFolder(folder.folders, folderId)
  );
};
