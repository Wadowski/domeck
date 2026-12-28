// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FolderRow, FolderSection, Text } from "@offgrid/ui";
import { SectionNewFolderButton } from "../../../../layouts/notes-layout/components/section-new-folder-button/section-new-folder-button.js";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { canAddSubfolder } from "../../../../lists/folders/can-add-subfolder.js";
import { ListFolderRow } from "../../../lists-page/components/list-folder-row/list-folder-row.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { CollectionsOwnerSectionProps } from "./types.js";

export const CollectionsOwnerSection = ({
  sectionKey,
  heading,
  view,
  familyId,
  ownerName,
  allCount,
  allTestId,
  folders,
  onNewFolder,
}: CollectionsOwnerSectionProps) => {
  const topLevelFolders = folders.filter((folder) => folder.parentId === null);
  return (
    <FolderSection
      heading={heading}
      headingAction={
        <SectionNewFolderButton
          name={ownerName}
          testId={`lists-collections-new-folder-in-${sectionKey}`}
          onClick={() => onNewFolder({ familyId, ownerName, parent: null })}
        />
      }
      rows={[
        <FolderRow
          key={`all-${sectionKey}`}
          to={toListsPath({ view })}
          icon="checklist"
          label={<Text variant="action" textId="lists.folders.allInSpace" />}
          count={allCount}
          testId={allTestId}
          renderLink={renderMobileListLink}
        />,
        ...topLevelFolders.map((folder) => (
          <ListFolderRow
            key={folder.id}
            folder={folder}
            familyId={familyId}
            ownerName={ownerName}
            canAddSubfolder={canAddSubfolder(folders, folder.id)}
          />
        )),
      ]}
      testId={`lists-collections-section-${sectionKey}`}
    />
  );
};
