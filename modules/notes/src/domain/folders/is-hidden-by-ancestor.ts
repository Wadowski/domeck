// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";
import { folderAncestorIds } from "@offgrid/contracts";

export const isHiddenByAncestor = (
  folders: ReadonlyMap<string, NoteFolderRow>,
  folderId: string,
): boolean =>
  folderAncestorIds(folders, folderId).some(
    (ancestorId) => (folders.get(ancestorId)?.deletedAt ?? null) !== null,
  );
