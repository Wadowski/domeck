// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";
import type { ListCounts, ListFoldersState, ListsOutletContext } from "../../../../lists/types.js";
import type { ListFolderDialogTarget } from "../../../../lists/folders/types.js";

export type CollectionsRowsProps = {
  readonly counts: ListCounts;
  readonly families: readonly FamilySummary[];
  readonly folders: ListFoldersState["folders"];
  readonly shared: ListsOutletContext["shared"];
  readonly onNewFolder: (target: ListFolderDialogTarget) => void;
};
