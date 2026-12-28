// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import { LISTS_FAMILY_VIEW_PREFIX } from "../../../../lists/constants.js";
import { toListsView } from "../../../../lists/to-lists-view.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { toMobileViewTextId } from "../lists-mobile-list/to-mobile-view-text-id.js";
import type { ListsViewTitleProps } from "./types.js";

export const ListsViewTitle = ({ view }: ListsViewTitleProps) => {
  const { families, folders } = useOutletContext<ListsOutletContext>();
  const family = families.find(
    (candidate) => `${LISTS_FAMILY_VIEW_PREFIX}${candidate.id}` === view,
  );
  const current = toListsView(view);
  if (current?.kind === "folder") {
    const folder = folders.folders.find((candidate) => candidate.id === current.id);
    return folder === undefined ? (
      <Text variant="heading" textId="lists.folders.unknown" />
    ) : (
      <Text variant="heading" value={folder.name} />
    );
  }
  return family === undefined ? (
    <Text variant="heading" textId={toMobileViewTextId(view)} />
  ) : (
    <Text variant="heading" value={family.name} />
  );
};
