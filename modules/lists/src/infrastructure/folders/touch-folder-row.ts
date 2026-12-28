// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListOwner } from "../../types.js";

export const touchFolderRow = async (
  tx: ModuleTransaction,
  folderId: string,
  owner: ListOwner,
): Promise<void> => {
  await tx.listsFolder.updateMany({
    where: { folderId, userId: owner.ownerUserId, familyId: owner.ownerFamilyId },
    data: { updatedAt: new Date() },
  });
};
