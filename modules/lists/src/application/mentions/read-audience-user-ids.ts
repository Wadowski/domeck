// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";
import { readListAudienceUserIds } from "./read-list-audience-user-ids.js";

export const readAudienceUserIds = async (
  tx: ModuleTransaction,
  list: ListRow,
  authorUserId: string,
): Promise<string[]> =>
  (await readListAudienceUserIds(tx, list)).filter((userId) => userId !== authorUserId);
