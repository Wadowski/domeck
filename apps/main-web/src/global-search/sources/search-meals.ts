// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_MEAL_SEARCH_MAX_QUERY_LENGTH } from "@offgrid/contracts";
import { searchFoodMeals } from "../../food/food-api.js";
import { SEARCH_FETCH_LIMIT } from "../constants.js";
import type { MealSearchHit, SearchSourceHits } from "../types.js";

export const searchMeals = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<MealSearchHit>> => {
  if (query.trim().length > FOOD_MEAL_SEARCH_MAX_QUERY_LENGTH) {
    return { items: [], hasMore: false };
  }
  const page = await searchFoodMeals({ q: query, limit: SEARCH_FETCH_LIMIT }, signal);
  return { items: page.meals, hasMore: page.nextCursor !== null };
};
