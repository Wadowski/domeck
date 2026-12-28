// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListFolderRow, NewListFolderInput } from "../../types.js";

export const insertFolderRow = (
  tx: ModuleTransaction,
  input: NewListFolderInput,
): Promise<ListFolderRow> => {
  const now = new Date();
  return tx.listsFolder.create({
    data: {
      folderId: input.folderId,
      parentId: input.parentId,
      userId: input.ownerUserId,
      familyId: input.ownerFamilyId,
      name: input.name,
      createdAt: now,
      updatedAt: now,
    },
  });
};
