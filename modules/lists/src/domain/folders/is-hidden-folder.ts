// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRow } from "../../types.js";
import { isHiddenByAncestor } from "./is-hidden-by-ancestor.js";

export const isHiddenFolder = (
  folders: ReadonlyMap<string, ListFolderRow>,
  folderId: string,
): boolean => {
  const folder = folders.get(folderId);
  return folder === undefined || folder.deletedAt !== null || isHiddenByAncestor(folders, folderId);
};
