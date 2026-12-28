// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isFolderHiddenByAncestor, isFolderVisible } from "@offgrid/contracts";
import type { ListFolderRow } from "../../types.js";

export const isListedFolder = (
  folders: ReadonlyMap<string, ListFolderRow>,
  row: ListFolderRow,
  trashed: boolean,
): boolean =>
  trashed
    ? row.deletedAt !== null && !isFolderHiddenByAncestor(folders, row.folderId)
    : isFolderVisible(folders, row.folderId);
