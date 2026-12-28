// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isWithinFolderDepthLimit, newFolderDepth } from "@offgrid/contracts";
import type { ListFolder } from "../types.js";

export const canAddSubfolder = (folders: readonly ListFolder[], folderId: string): boolean => {
  const folderIndex = new Map(folders.map((folder) => [folder.id, { parentId: folder.parentId }]));
  return isWithinFolderDepthLimit(newFolderDepth(folderIndex, folderId));
};
