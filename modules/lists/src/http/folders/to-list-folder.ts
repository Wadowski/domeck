// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRecord } from "../../types.js";

export const toListFolder = (folder: ListFolderRecord) => ({
  id: folder.id,
  ownerUserId: folder.ownerUserId,
  ownerFamilyId: folder.ownerFamilyId,
  parentId: folder.parentId,
  name: folder.name,
  listCount: folder.listCount,
  createdAt: folder.createdAt.toISOString(),
  updatedAt: folder.updatedAt.toISOString(),
  deletedAt: folder.deletedAt === null ? null : folder.deletedAt.toISOString(),
});
