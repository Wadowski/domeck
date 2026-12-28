// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRecord, ListFolderRow } from "../../types.js";

export const toListFolderRecord = (row: ListFolderRow, listCount: number): ListFolderRecord => ({
  id: row.folderId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  parentId: row.parentId,
  name: row.name,
  listCount,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  deletedAt: row.deletedAt,
});
