// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findAssignedUserIds = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<string[]> =>
  (
    await tx.listsItem.findMany({
      where: { listId, deletedAt: null, assigneeUserId: { not: null } },
      distinct: ["assigneeUserId"],
      select: { assigneeUserId: true },
    })
  ).flatMap((row) => (row.assigneeUserId === null ? [] : [row.assigneeUserId]));
