// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListFolderRow } from "../../types.js";

export const findFolderRow = (
  tx: ModuleTransaction,
  folderId: string,
): Promise<ListFolderRow | null> => tx.listsFolder.findFirst({ where: { folderId } });
