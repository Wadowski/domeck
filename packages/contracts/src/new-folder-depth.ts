// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderDepth } from "./folder-depth.js";

export const newFolderDepth = (
  folders: ReadonlyMap<string, { readonly parentId: string | null }>,
  parentId: string | null,
): number => (parentId === null ? 1 : folderDepth(folders, parentId) + 1);
