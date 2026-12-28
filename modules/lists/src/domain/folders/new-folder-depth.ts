// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderAncestorIds } from "@offgrid/contracts";
import type { ListFolderRow } from "../../types.js";

export const newFolderDepth = (
  folders: ReadonlyMap<string, ListFolderRow>,
  parentId: string | null,
): number => (parentId === null ? 1 : folderAncestorIds(folders, parentId).length + 2);
