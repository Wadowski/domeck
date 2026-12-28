// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListFolderRow, ListOwner } from "../../types.js";

export const loadOwnerFolderRows = (
  tx: ModuleTransaction,
  owner: ListOwner,
): Promise<ListFolderRow[]> =>
  tx.listsFolder.findMany({
    where: { userId: owner.ownerUserId, familyId: owner.ownerFamilyId },
  });
