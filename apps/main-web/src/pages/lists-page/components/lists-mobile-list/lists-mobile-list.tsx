// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListsView } from "../../../../lists/to-lists-view.js";
import { ListsListPane } from "../lists-list-pane/lists-list-pane.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { ListsViewTitle } from "../lists-view-title/lists-view-title.js";
import { ListsMobileChildFolders } from "./components/lists-mobile-child-folders/lists-mobile-child-folders.js";
import type { ListsMobileListProps } from "./types.js";

export const ListsMobileList = ({ selection }: ListsMobileListProps) => {
  const current = toListsView(selection.view);
  return (
    <ListsMobileScreen title={<ListsViewTitle view={selection.view} />} testId="lists-mobile-list">
      {current?.kind === "folder" ? <ListsMobileChildFolders folderId={current.id} /> : null}
      <ListsListPane selection={selection} />
    </ListsMobileScreen>
  );
};
