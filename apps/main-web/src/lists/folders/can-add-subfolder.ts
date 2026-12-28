// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderAncestorIds } from "@offgrid/contracts";
import type { ListFolder } from "../types.js";
import { MAX_ANCESTORS_FOR_SUBFOLDER } from "./constants.js";

export const canAddSubfolder = (folders: readonly ListFolder[], folderId: string): boolean => {
  const folderIndex = new Map(folders.map((folder) => [folder.id, { parentId: folder.parentId }]));
  return folderAncestorIds(folderIndex, folderId).length <= MAX_ANCESTORS_FOR_SUBFOLDER;
};
