// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "@offgrid/ui";
import { ListFolderActionsMenu } from "../../../../../../../../lists/folders/components/list-folder-actions-menu/list-folder-actions-menu.js";
import { canAddSubfolder } from "../../../../../../../../lists/folders/can-add-subfolder.js";
import type { ListFolder } from "../../../../../../../../lists/types.js";

export const withFolderActions = (
  nodes: readonly TreeNode[],
  folders: readonly ListFolder[],
  familyId: string | null,
  ownerName: string,
): TreeNode[] =>
  nodes.map((node) => {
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
                canAddSubfolder={canAddSubfolder(folders, folder.id)}
              />
            </span>
          </>
        ),
    };
  });
