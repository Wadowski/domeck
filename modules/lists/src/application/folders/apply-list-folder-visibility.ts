// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishListUpdated } from "../../events/publish-list-updated.js";
import { setListFolderTrashed } from "../../infrastructure/lists/set-list-folder-trashed.js";
import { toListRecord } from "../../infrastructure/lists/to-list-record.js";
import type { ListRow } from "../../types.js";

export const applyListFolderVisibility = async (
  tx: ModuleTransaction,
  list: ListRow,
  folderHidden: boolean,
): Promise<void> => {
  const listHiddenByFolder = list.folderTrashedAt !== null;
  if (listHiddenByFolder === folderHidden) {
    return;
  }
  const row = await setListFolderTrashed(tx, list.listId, folderHidden ? new Date() : null);
  await publishListUpdated(tx, toListRecord(row, []));
};
