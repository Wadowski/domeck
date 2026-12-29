// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { webListsClient } from "../../../api/web-api-client.js";
import { LINK_PICKER_SEARCH_LIMIT } from "../../constants.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerSearchList } from "../link-picker-search-list/link-picker-search-list.js";
import { useLinkSearch } from "../link-picker-search-list/use-link-search.js";

export const LinkPickerListList = ({
  searchText,
  linkedIds,
  excludedId,
  linking,
  familyId,
  onChoose,
}: LinkPickerSourceProps) => {
  const load = useCallback(async (query: string) => {
    const page = await webListsClient.listLists({
      limit: LINK_PICKER_SEARCH_LIMIT,
      ...(query === "" ? {} : { q: query }),
    });
    return page.items.map((list) => ({ id: list.id, title: list.title }));
  }, []);
  const search = useLinkSearch(searchText, load);

  return (
    <LinkPickerSearchList
      search={search}
      searching={searchText.trim() !== ""}
      iconName="checklist"
      iconColorToken="color-warn"
      textIds={{
        empty: "linkPicker.empty.list",
        emptySearch: "linkPicker.emptySearch.list",
        loadFailed: "linkPicker.loadFailed.list",
      }}
      linkedIds={linkedIds}
      excludedId={excludedId}
      linking={linking}
      onChoose={(listId, title) => onChoose(listId, familyId, title)}
    />
  );
};
