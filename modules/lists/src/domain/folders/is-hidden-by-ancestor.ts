// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderAncestorIds } from "@offgrid/contracts";
import type { ListFolderRow } from "../../types.js";

export const isHiddenByAncestor = (
  folders: ReadonlyMap<string, ListFolderRow>,
  folderId: string,
): boolean =>
  folderAncestorIds(folders, folderId).some(
    (ancestorId) => (folders.get(ancestorId)?.deletedAt ?? null) !== null,
  );
