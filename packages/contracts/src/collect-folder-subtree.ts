// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const collectFolderSubtree = <
  Folder extends { readonly folderId: string; readonly parentId: string | null },
>(
  folders: readonly Folder[],
  folderId: string,
): Folder[] => {
  const root = folders.find((folder) => folder.folderId === folderId);
  if (root === undefined) {
    return [];
  }
  const children = folders.filter((folder) => folder.parentId === folderId);
  return [root, ...children.flatMap((child) => collectFolderSubtree(folders, child.folderId))];
};
