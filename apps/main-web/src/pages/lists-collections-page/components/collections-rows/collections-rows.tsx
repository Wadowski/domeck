// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FolderRow, FolderSection, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { LISTS_FAMILY_VIEW_PREFIX } from "../../../../lists/constants.js";
import { toOwnerFolders } from "../../../../lists/folders/to-owner-folders.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { CollectionsOwnerSection } from "../collections-owner-section/collections-owner-section.js";
import { CollectionsSharedSection } from "../collections-shared-section/collections-shared-section.js";
import type { CollectionsRowsProps } from "./types.js";

export const CollectionsRows = ({
  counts,
  families,
  folders,
  shared,
  onNewFolder,
}: CollectionsRowsProps) => {
  const { t } = useTranslation();
  return (
    <>
      <FolderSection
        heading={<Text variant="label" textId="lists.mobile.collectionsTitle" />}
        rows={[
          { view: "all", icon: "checklist", textId: "lists.rail.all", count: counts.all } as const,
          {
            view: "general",
            icon: "list",
            textId: "lists.rail.general",
            count: counts.general,
          } as const,
          {
            view: "shopping",
            icon: "shopping_cart",
            textId: "lists.rail.shopping",
            count: counts.shopping,
          } as const,
        ].map((row) => (
          <FolderRow
            key={row.view}
            to={toListsPath({ view: row.view })}
            icon={row.icon}
            label={<Text variant="action" textId={row.textId} />}
            count={row.count}
            testId={`lists-collection-row-${row.view}`}
            renderLink={renderMobileListLink}
          />
        ))}
        testId="lists-collections-section-collections"
      />
      <CollectionsOwnerSection
        sectionKey="personal"
        allTestId="lists-collection-row-personal"
        heading={<Text variant="label" textId="lists.mobile.personalHeading" />}
        view="personal"
        familyId={null}
        ownerName={t("lists.rail.personal")}
        allCount={counts.personal}
        folders={toOwnerFolders(folders, null)}
        onNewFolder={onNewFolder}
      />
      {families.map((family) => (
        <CollectionsOwnerSection
          key={family.id}
          sectionKey={family.id}
          allTestId={`lists-collection-row-family-${family.id}`}
          heading={<Text variant="label" value={family.name} />}
          view={`${LISTS_FAMILY_VIEW_PREFIX}${family.id}`}
          familyId={family.id}
          ownerName={family.name}
          allCount={counts.families.find((entry) => entry.familyId === family.id)?.count ?? 0}
          folders={toOwnerFolders(folders, family.id)}
          onNewFolder={onNewFolder}
        />
      ))}
      <CollectionsSharedSection shared={shared} />
      <FolderSection
        heading={<Text variant="label" textId="lists.mobile.moreHeading" />}
        rows={[
          <FolderRow
            key="trash"
            to={toListsPath({ view: "trash" })}
            icon="delete"
            label={<Text variant="action" textId="lists.rail.trash" />}
            count={counts.trash}
            testId="lists-collections-row-trash"
            renderLink={renderMobileListLink}
          />,
        ]}
        testId="lists-collections-section-more"
      />
    </>
  );
};
