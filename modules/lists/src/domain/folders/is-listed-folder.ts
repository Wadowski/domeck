// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRow } from "../../types.js";
import { isHiddenByAncestor } from "./is-hidden-by-ancestor.js";
import { isHiddenFolder } from "./is-hidden-folder.js";

export const isListedFolder = (
  folders: ReadonlyMap<string, ListFolderRow>,
  row: ListFolderRow,
  trashed: boolean,
): boolean =>
  trashed
    ? row.deletedAt !== null && !isHiddenByAncestor(folders, row.folderId)
    : !isHiddenFolder(folders, row.folderId);
