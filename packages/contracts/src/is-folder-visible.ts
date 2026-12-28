// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isFolderHiddenByAncestor } from "./is-folder-hidden-by-ancestor.js";

export const isFolderVisible = (
  folders: ReadonlyMap<
    string,
    { readonly parentId: string | null; readonly deletedAt: Date | null }
  >,
  folderId: string,
): boolean => {
  const folder = folders.get(folderId);
  return (
    folder !== undefined &&
    folder.deletedAt === null &&
    !isFolderHiddenByAncestor(folders, folderId)
  );
};
