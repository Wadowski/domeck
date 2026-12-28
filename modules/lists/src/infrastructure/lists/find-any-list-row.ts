// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";

export const findAnyListRow = (tx: ModuleTransaction, listId: string): Promise<ListRow | null> =>
  tx.listsList.findUnique({ where: { listId } });
