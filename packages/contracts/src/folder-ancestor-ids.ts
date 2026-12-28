// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const folderAncestorIds = (
  folders: ReadonlyMap<string, { readonly parentId: string | null }>,
  folderId: string,
): string[] => {
  const ancestorIds: string[] = [];
  let parentId = folders.get(folderId)?.parentId ?? null;
  while (parentId !== null && !ancestorIds.includes(parentId)) {
    ancestorIds.push(parentId);
    parentId = folders.get(parentId)?.parentId ?? null;
  }
  return ancestorIds;
};
