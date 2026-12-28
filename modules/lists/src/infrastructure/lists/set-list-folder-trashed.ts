// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";

export const setListFolderTrashed = (
  tx: ModuleTransaction,
  listId: string,
  folderTrashedAt: Date | null,
): Promise<ListRow> =>
  tx.listsList.update({
    where: { listId },
    data: { folderTrashedAt, version: { increment: 1 } },
  });
