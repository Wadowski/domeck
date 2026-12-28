// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderAncestorIds } from "./folder-ancestor-ids.js";

export const isFolderHiddenByAncestor = (
  folders: ReadonlyMap<
    string,
    { readonly parentId: string | null; readonly deletedAt: Date | null }
  >,
  folderId: string,
): boolean =>
  folderAncestorIds(folders, folderId).some(
    (ancestorId) => (folders.get(ancestorId)?.deletedAt ?? null) !== null,
  );
