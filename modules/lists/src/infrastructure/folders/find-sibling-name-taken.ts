// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListOwner } from "../../types.js";

export const findSiblingNameTaken = async (
  tx: ModuleTransaction,
  owner: ListOwner,
  parentId: string | null,
  name: string,
  excludedFolderId: string | null,
): Promise<boolean> => {
  const sibling = await tx.listsFolder.findFirst({
    where: {
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
      parentId,
      deletedAt: null,
      name: { equals: name, mode: "insensitive" },
      ...(excludedFolderId === null ? {} : { folderId: { not: excludedFolderId } }),
    },
    select: { folderId: true },
  });
  return sibling !== null;
};
