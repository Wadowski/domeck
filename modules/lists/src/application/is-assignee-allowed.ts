// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withListsMentionsContext, type ModuleTransaction } from "@offgrid/db";
import { readListAudienceUserIds } from "./mentions/read-list-audience-user-ids.js";
import type { ListRow } from "../types.js";

export const isAssigneeAllowed = async (
  tx: ModuleTransaction,
  list: ListRow,
  userId: string,
): Promise<boolean> => {
  if (list.userId === userId) {
    return true;
  }
  await withListsMentionsContext(tx);
  return (await readListAudienceUserIds(tx, list)).includes(userId);
};
