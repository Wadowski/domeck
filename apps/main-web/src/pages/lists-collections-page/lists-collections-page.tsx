// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  EmptyState,
  FoldersError,
  FoldersHeader,
  FoldersSkeleton,
  Text,
  foldersHeaderCountStyle,
  foldersHeaderTitleStyle,
} from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import type { ListsOutletContext } from "../../lists/types.js";
import { CollectionsRows } from "./components/collections-rows/collections-rows.js";
import { listsCollectionsPageStyle } from "./styles.js";

export const ListsCollectionsPage = () => {
  const { rail, families, folders, shared, onNewFolder } = useOutletContext<ListsOutletContext>();
  const topLevelFolderCount = folders.folders.filter((folder) => folder.parentId === null).length;
  const collectionCount = 4 + families.length + topLevelFolderCount;

  const retryAll = () => {
    void rail.retry();
    void folders.refresh();
  };

  const renderBody = () => {
    if (rail.status === "loading" || folders.status === "loading") {
      return <FoldersSkeleton testId="lists-collections-skeleton" />;
    }
    if (rail.status === "failed" || folders.status === "failed") {
      return (
        <FoldersError
          message={<Text variant="error" textId="lists.mobile.collectionsLoadFailed" />}
          retryLabel={<Text variant="action" textId="lists.list.retry" />}
          onRetry={retryAll}
          testId="lists-collections-error"
          retryTestId="lists-collections-retry"
        />
      );
    }
    return (
      <>
        <CollectionsRows
          counts={rail.counts}
          families={families}
          folders={folders.folders}
          shared={shared}
          onNewFolder={onNewFolder}
        />
        {rail.counts.all === 0 ? (
          <EmptyState
            testId="lists-collections-empty"
            titleTextId="lists.mobile.collectionsEmpty"
            hintTextId="lists.mobile.collectionsEmptyHint"
            hintVariant="body"
            iconName="checklist"
            role="status"
          />
        ) : null}
      </>
    );
  };

  return (
    <section style={listsCollectionsPageStyle} data-testid="lists-collections-page">
      <FoldersHeader
        title={
          <Text
            variant="heading"
            textId="lists.mobile.collectionsTitle"
            style={foldersHeaderTitleStyle}
          />
        }
        caption={
          <Text
            variant="caption"
            textId="lists.mobile.collectionsCount"
            values={{ count: collectionCount }}
            style={foldersHeaderCountStyle}
          />
        }
      />
      {renderBody()}
    </section>
  );
};
