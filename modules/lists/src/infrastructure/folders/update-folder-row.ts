// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListFolderChanges, ListFolderRow } from "../../types.js";

export const updateFolderRow = (
  tx: ModuleTransaction,
  folderId: string,
  changes: ListFolderChanges,
): Promise<ListFolderRow> =>
  tx.listsFolder.update({
    where: { folderId },
    data: { name: changes.name, deletedAt: changes.deletedAt, updatedAt: new Date() },
  });
