// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_MEAL_SEARCH_MAX_QUERY_LENGTH } from "@offgrid/contracts";
import { useCallback } from "react";
import { searchFoodMeals } from "../../../food/food-api.js";
import { LINK_PICKER_SEARCH_LIMIT } from "../../constants.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerSearchList } from "../link-picker-search-list/link-picker-search-list.js";
import { useLinkSearch } from "../link-picker-search-list/use-link-search.js";

export const LinkPickerMealList = ({
  searchText,
  linkedIds,
  excludedId,
  linking,
  familyId,
  onChoose,
}: LinkPickerSourceProps) => {
  const load = useCallback(async (query: string, signal: AbortSignal) => {
    const page = await searchFoodMeals(
      {
        limit: LINK_PICKER_SEARCH_LIMIT,
        ...(query === "" ? {} : { q: query.slice(0, FOOD_MEAL_SEARCH_MAX_QUERY_LENGTH) }),
      },
      signal,
    );
    return page.meals.map((meal) => ({ id: meal.id, title: meal.currentVersion.title }));
  }, []);
  const search = useLinkSearch(searchText, load);

  return (
    <LinkPickerSearchList
      search={search}
      searching={searchText.trim() !== ""}
      iconName="restaurant"
      iconColorToken="color-app-meals-to"
      textIds={{
        empty: "linkPicker.empty.meal",
        emptySearch: "linkPicker.emptySearch.meal",
        loadFailed: "linkPicker.loadFailed.meal",
      }}
      linkedIds={linkedIds}
      excludedId={excludedId}
      linking={linking}
      onChoose={(mealId, title) => onChoose(mealId, familyId, title)}
    />
  );
};
