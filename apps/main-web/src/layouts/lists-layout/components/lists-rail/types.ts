// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";
import type { ListFolderDialogTarget } from "../../../../lists/folders/types.js";
import type {
  ListFoldersState,
  ListsOutletContext,
  ListsSelection,
} from "../../../../lists/types.js";

export type ListsRailProps = {
  readonly families: readonly FamilySummary[];
  readonly rail: ListsOutletContext["rail"];
  readonly shared: ListsOutletContext["shared"];
  readonly folders: ListFoldersState;
  readonly selection: ListsSelection;
  readonly onNewFolder: (target: ListFolderDialogTarget) => void;
};
