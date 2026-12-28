// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findAnyListRow } from "../../infrastructure/lists/find-any-list-row.js";
import type { ListRow } from "../../types.js";
import { lockFolderChains } from "./lock-folder-chains.js";

export const lockListPlacement = async (
  tx: ModuleTransaction,
  listId: string,
  targetFolderIds: readonly string[],
  lockedFolderIds: ReadonlySet<string> = new Set(),
): Promise<ListRow | null> => {
  const current = await findAnyListRow(tx, listId);
  if (current === null) {
    return null;
  }
  const owner = { ownerUserId: current.userId, ownerFamilyId: current.familyId };
  const wanted = [...targetFolderIds, ...(current.folderId === null ? [] : [current.folderId])];
  const locked = new Set([...lockedFolderIds, ...(await lockFolderChains(tx, owner, wanted))]);
  const reread = await findAnyListRow(tx, listId);
  if (reread === null || reread.folderId === null || locked.has(reread.folderId)) {
    return reread;
  }
  return lockListPlacement(tx, listId, [], locked);
};
