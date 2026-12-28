// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { readListShareUserIds } from "../../infrastructure/mentions/read-list-share-user-ids.js";
import type { ListRow } from "../../types.js";
import { readOwnerOrMemberIds } from "./read-owner-or-member-ids.js";

export const readListAudienceUserIds = async (
  tx: ModuleTransaction,
  list: ListRow,
): Promise<string[]> => {
  const ownerOrMemberIds = await readOwnerOrMemberIds(tx, list);
  const shareUserIds = await readListShareUserIds(tx, list.listId);
  return [...new Set([...ownerOrMemberIds, ...shareUserIds])];
};
