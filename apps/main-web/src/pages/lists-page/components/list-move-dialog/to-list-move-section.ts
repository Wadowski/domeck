// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveDialogSection } from "@offgrid/ui";
import { disableTreeFolder } from "../../../../notes/disable-tree-folder.js";
import { toFolderTreeNodes } from "../../../../notes/to-folder-tree-nodes.js";
import type { ListFolder } from "../../../../lists/types.js";
import { LIST_MOVE_PERSONAL_KEY } from "./constants.js";

export const toListMoveSection = (
  ownerFolders: readonly ListFolder[],
  ownerFamilyId: string | null,
  familyName: string | null,
  folderId: string | null,
): MoveDialogSection => {
  const key = ownerFamilyId ?? LIST_MOVE_PERSONAL_KEY;
  return {
    key,
    familyName,
    noFolderDisabled: folderId === null,
    nodes: disableTreeFolder(
      toFolderTreeNodes(ownerFolders, (folder) => folder.listCount),
      folderId,
    ),
    testIds: {
      group: `list-move-group-${key}`,
      noFolder: `list-move-no-folder-${key}`,
      tree: `list-move-tree-${key}`,
    },
  };
};
