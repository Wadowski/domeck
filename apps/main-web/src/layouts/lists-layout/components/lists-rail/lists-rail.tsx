// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailError, RailHeader, RailSkeleton, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { LISTS_FAMILY_VIEW_PREFIX } from "../../../../lists/constants.js";
import { toOwnerFolders } from "../../../../lists/folders/to-owner-folders.js";
import { ListsRailLink } from "./components/lists-rail-link/lists-rail-link.js";
import { ListsOwnerSection } from "./components/lists-owner-section/lists-owner-section.js";
import { ListsSharedWithMeSection } from "./components/lists-shared-with-me-section/lists-shared-with-me-section.js";
import { listsRailDividerStyle, listsRailSectionsStyle, listsRailStyle } from "./styles.js";
import type { ListsRailProps } from "./types.js";

export const ListsRail = ({
  families,
  rail,
  shared,
  folders,
  selection,
  onNewFolder,
}: ListsRailProps) => {
  const { t } = useTranslation();
  const { counts } = rail;
  const countOfFamily = (familyId: string): number =>
    counts.families.find((entry) => entry.familyId === familyId)?.count ?? 0;

  const renderEntries = () => (
    <div style={listsRailSectionsStyle}>
      <ListsRailLink
        view="all"
        icon="checklist"
        selected={selection.view === "all"}
        count={counts.all}
        testId="rail-all"
      >
        <Text variant="body" element="span" textId="lists.rail.all" />
      </ListsRailLink>
      <ListsRailLink
        view="general"
        icon="list"
        selected={selection.view === "general"}
        count={counts.general}
        testId="rail-general"
      >
        <Text variant="body" element="span" textId="lists.rail.general" />
      </ListsRailLink>
      <ListsRailLink
        view="shopping"
        icon="shopping_cart"
        selected={selection.view === "shopping"}
        count={counts.shopping}
        testId="rail-shopping"
      >
        <Text variant="body" element="span" textId="lists.rail.shopping" />
      </ListsRailLink>
      <ListsOwnerSection
        sectionKey="personal"
        view="personal"
        familyId={null}
        ownerName={t("lists.rail.personal")}
        heading={<Text variant="label" element="span" textId="lists.rail.personal" />}
        icon="person"
        allCount={counts.personal}
        allTestId="rail-personal"
        folders={toOwnerFolders(folders.folders, null)}
        status={folders.status}
        selectedView={selection.view}
        onNewFolder={onNewFolder}
        onRetry={() => void folders.refresh()}
      />
      {families.map((family) => {
        const view = `${LISTS_FAMILY_VIEW_PREFIX}${family.id}`;
        return (
          <ListsOwnerSection
            key={family.id}
            sectionKey={family.id}
            view={view}
            familyId={family.id}
            ownerName={family.name}
            heading={<Text variant="label" element="span" value={family.name} />}
            icon="family_restroom"
            allCount={countOfFamily(family.id)}
            allTestId={`rail-family-${family.id}`}
            folders={toOwnerFolders(folders.folders, family.id)}
            status={folders.status}
            selectedView={selection.view}
            onNewFolder={onNewFolder}
            onRetry={() => void folders.refresh()}
          />
        );
      })}
      <ListsSharedWithMeSection shared={shared} selectedListId={selection.listId} />
      <hr style={listsRailDividerStyle} />
      <ListsRailLink
        view="trash"
        icon="delete"
        selected={selection.view === "trash"}
        count={counts.trash}
        testId="rail-trash"
      >
        <Text variant="body" element="span" textId="lists.rail.trash" />
      </ListsRailLink>
    </div>
  );

  return (
    <aside style={listsRailStyle} data-testid="lists-rail">
      <RailHeader heading={<Text variant="label" element="span" textId="lists.rail.heading" />} />
      <nav aria-label={t("lists.rail.navLabel")}>
        {rail.status === "loading" ? <RailSkeleton /> : null}
        {rail.status === "failed" ? (
          <RailError
            onRetry={() => void rail.retry()}
            messageTextId="lists.rail.loadFailed"
            testId="rail-error"
          />
        ) : null}
        {rail.status === "ready" ? renderEntries() : null}
      </nav>
    </aside>
  );
};
