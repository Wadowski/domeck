// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRow, ListOwner } from "../../types.js";

export const folderOwner = (row: ListFolderRow): ListOwner => ({
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
});
