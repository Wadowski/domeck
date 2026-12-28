// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FolderRow, Text } from "@offgrid/ui";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { LISTS_FOLDER_VIEW_PREFIX } from "../../../../lists/constants.js";
import { ListFolderActionsMenu } from "../../../../lists/folders/components/list-folder-actions-menu/list-folder-actions-menu.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { ListFolderRowProps } from "./types.js";

export const ListFolderRow = ({
  folder,
  familyId,
  ownerName,
  canAddSubfolder,
}: ListFolderRowProps) => (
  <FolderRow
    to={toListsPath({ view: `${LISTS_FOLDER_VIEW_PREFIX}${folder.id}` })}
    icon="folder"
    label={<Text variant="action" value={folder.name} />}
    count={folder.listCount}
    testId={`folder-row-${folder.id}`}
    renderLink={renderMobileListLink}
    action={
      <ListFolderActionsMenu
        folder={folder}
        familyId={familyId}
        ownerName={ownerName}
        canAddSubfolder={canAddSubfolder}
      />
    }
  />
);
