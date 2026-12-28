// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FolderSection, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { toOwnerFolders } from "../../../../../../lists/folders/to-owner-folders.js";
import type { ListsOutletContext } from "../../../../../../lists/types.js";
import { ListFolderRow } from "../../../list-folder-row/list-folder-row.js";
import { canAddSubfolder } from "../../../../../../lists/folders/can-add-subfolder.js";
import type { ListsMobileChildFoldersProps } from "./types.js";

export const ListsMobileChildFolders = ({ folderId }: ListsMobileChildFoldersProps) => {
  const { t } = useTranslation();
  const { families, folders } = useOutletContext<ListsOutletContext>();
  const folder = folders.folders.find((candidate) => candidate.id === folderId);
  if (folder === undefined) {
    return null;
  }
  const ownerFolders = toOwnerFolders(folders.folders, folder.ownerFamilyId);
  const childFolders = ownerFolders.filter((candidate) => candidate.parentId === folderId);
  if (childFolders.length === 0) {
    return null;
  }
  const family = families.find((candidate) => candidate.id === folder.ownerFamilyId);
  const ownerName = family?.name ?? t("lists.rail.personal");
  return (
    <FolderSection
      heading={
        family === undefined ? (
          <Text variant="label" textId="lists.mobile.personalHeading" />
        ) : (
          <Text variant="label" value={family.name} />
        )
      }
      rows={childFolders.map((child) => (
        <ListFolderRow
          key={child.id}
          folder={child}
          familyId={folder.ownerFamilyId}
          ownerName={ownerName}
          canAddSubfolder={canAddSubfolder(ownerFolders, child.id)}
        />
      ))}
      testId="lists-mobile-child-folders"
    />
  );
};
