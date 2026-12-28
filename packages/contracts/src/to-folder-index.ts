// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toFolderIndex = <Folder extends { readonly folderId: string }>(
  rows: readonly Folder[],
): ReadonlyMap<string, Folder> => new Map(rows.map((row) => [row.folderId, row] as const));
