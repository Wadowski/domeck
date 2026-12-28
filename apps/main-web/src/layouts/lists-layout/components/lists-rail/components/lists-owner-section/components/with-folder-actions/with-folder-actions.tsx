// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "@offgrid/ui";
import { ListFolderActionsMenu } from "../../../../../../../../lists/folders/components/list-folder-actions-menu/list-folder-actions-menu.js";
import { FOLDER_MAX_DEPTH, folderAncestorIds } from "@offgrid/contracts";
import type { ListFolder } from "../../../../../../../../lists/types.js";

const MAX_ANCESTORS_FOR_SUBFOLDER = FOLDER_MAX_DEPTH - 2;

export const withFolderActions = (
  nodes: readonly TreeNode[],
  folders: readonly ListFolder[],
  familyId: string | null,
  ownerName: string,
): TreeNode[] => {
  const folderIndex = new Map(folders.map((folder) => [folder.id, { parentId: folder.parentId }]));
  return nodes.map((node) => {
    const folder = folders.find((candidate) => candidate.id === node.id);
    return {
      ...node,
      children: withFolderActions(node.children ?? [], folders, familyId, ownerName),
      caption:
        folder === undefined ? (
          node.caption
        ) : (
          <>
            {node.caption}
            <span onClick={(event) => event.stopPropagation()}>
              <ListFolderActionsMenu
                folder={folder}
                familyId={familyId}
                ownerName={ownerName}
                canAddSubfolder={
                  folderAncestorIds(folderIndex, folder.id).length <= MAX_ANCESTORS_FOR_SUBFOLDER
                }
              />
            </span>
          </>
        ),
    };
  });
};
