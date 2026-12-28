// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateListFolder = async (
  tx: ModuleTransaction,
  listId: string,
  folderId: string | null,
): Promise<void> => {
  await tx.listsList.update({ where: { listId }, data: { folderId } });
};
