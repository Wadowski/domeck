// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";
import type { ListFoldersState } from "../../../../lists/types.js";

export type ListsTrashFoldersProps = {
  readonly state: ListFoldersState;
  readonly families: readonly FamilySummary[];
};
