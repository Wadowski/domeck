// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TrashListBody } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useRestoreListFolder } from "../../../../lists/folders/use-restore-list-folder.js";
import { toTrashFolderTitle } from "../../../../lists/folders/to-trash-folder-title.js";
import { toShortDate } from "../../../../notes/to-short-date.js";
import { ListsListError } from "../lists-list-pane/components/lists-list-error/lists-list-error.js";
import { LISTS_TRASH_FOLDER_LABELS, LISTS_TRASH_FOLDER_TEST_IDS } from "./constants.js";
import { listsTrashFoldersStyle } from "./styles.js";
import type { ListsTrashFoldersProps } from "./types.js";

export const ListsTrashFolders = ({ state, families }: ListsTrashFoldersProps) => {
  const { t, i18n } = useTranslation();
  const restore = useRestoreListFolder();

  if (state.status === "loading") {
    return null;
  }
  if (state.status === "ready" && state.folders.length === 0) {
    return null;
  }

  return (
    <section style={listsTrashFoldersStyle} data-testid={LISTS_TRASH_FOLDER_TEST_IDS.container}>
      <Text variant="subheading" textId="lists.folders.trash.heading" />
      {state.status === "failed" ? (
        <ListsListError onRetry={() => void state.refresh()} />
      ) : (
        <TrashListBody
          labels={LISTS_TRASH_FOLDER_LABELS}
          testIds={LISTS_TRASH_FOLDER_TEST_IDS}
          icon="folder"
          items={state.folders.map((folder) => ({
            id: folder.id,
            title: toTrashFolderTitle(folder, families, t),
            deletedLabel: toShortDate(folder.deletedAt ?? folder.updatedAt, i18n.language),
          }))}
          busy={restore.status === "saving"}
          onRestore={(id) => void restore.restore(id)}
        />
      )}
    </section>
  );
};
