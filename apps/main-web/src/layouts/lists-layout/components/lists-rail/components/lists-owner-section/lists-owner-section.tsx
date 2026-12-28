// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { OwnerSection } from "@offgrid/ui";
import type { RailSectionLink } from "@offgrid/ui";
import { SectionNewFolderButton } from "../../../../../notes-layout/components/section-new-folder-button/section-new-folder-button.js";
import { Link, useNavigate } from "react-router-dom";
import { LISTS_FOLDER_VIEW_PREFIX } from "../../../../../../lists/constants.js";
import { toListsPath } from "../../../../../../lists/to-lists-path.js";
import { toFolderTreeNodes } from "../../../../../../notes/to-folder-tree-nodes.js";
import { withFolderActions } from "./components/with-folder-actions/with-folder-actions.js";
import type { ListsOwnerSectionProps } from "./types.js";

const LISTS_OWNER_SECTION_EMPTY_LABELS = {
  titleTextId: "lists.folders.emptyTitle",
  hintTextId: "lists.folders.emptyHint",
} as const;

const LISTS_FOLDER_NODE_TEST_ID_PREFIX = "rail-folder-";

const folderIdOfView = (view: string): string | null =>
  view.startsWith(LISTS_FOLDER_VIEW_PREFIX) ? view.slice(LISTS_FOLDER_VIEW_PREFIX.length) : null;

export const ListsOwnerSection = ({
  sectionKey,
  view,
  familyId,
  ownerName,
  heading,
  icon,
  allCount,
  allTestId,
  folders,
  status,
  selectedView,
  onNewFolder,
  onRetry,
}: ListsOwnerSectionProps) => {
  const navigate = useNavigate();
  const allLink: RailSectionLink = {
    key: `all-${sectionKey}`,
    to: toListsPath({ view }),
    icon: "checklist",
    selected: selectedView === view,
    count: allCount,
    labelTextId: "lists.rail.all",
    testId: allTestId,
  };

  return (
    <OwnerSection
      testIds={{
        section: `lists-section-${sectionKey}`,
        error: `lists-section-${sectionKey}-error`,
        empty: `lists-section-${sectionKey}-empty`,
        tree: `lists-section-${sectionKey}-folders`,
        nodePrefix: LISTS_FOLDER_NODE_TEST_ID_PREFIX,
      }}
      emptyLabels={LISTS_OWNER_SECTION_EMPTY_LABELS}
      heading={heading}
      icon={icon}
      headerAction={
        <SectionNewFolderButton
          name={ownerName}
          testId={`rail-new-folder-in-${sectionKey}`}
          onClick={() => onNewFolder({ familyId, ownerName, parent: null })}
        />
      }
      status={status}
      treeLabel={ownerName}
      leadingLinks={[allLink]}
      trailingLinks={[]}
      nodes={withFolderActions(
        toFolderTreeNodes(folders, (folder) => folder.listCount),
        folders,
        familyId,
        ownerName,
      )}
      selectedFolderId={folderIdOfView(selectedView)}
      onSelectFolder={(folderId) =>
        navigate(toListsPath({ view: `${LISTS_FOLDER_VIEW_PREFIX}${folderId}` }))
      }
      renderLink={(to, linkProps) => <Link to={to} {...linkProps} />}
      onRetry={onRetry}
    />
  );
};
