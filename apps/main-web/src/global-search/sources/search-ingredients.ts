// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_INGREDIENT_SEARCH_MAX_QUERY_LENGTH } from "@offgrid/contracts";
import { listFoodIngredientCategories, searchFoodIngredients } from "../../food/food-api.js";
import { SEARCH_FETCH_LIMIT } from "../constants.js";
import type { IngredientSearchHit, SearchSourceHits } from "../types.js";

export const searchIngredients = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<IngredientSearchHit>> => {
  if (query.trim().length > FOOD_INGREDIENT_SEARCH_MAX_QUERY_LENGTH) {
    return { items: [], hasMore: false };
  }
  const [page, { categories }] = await Promise.all([
    searchFoodIngredients({ q: query, limit: SEARCH_FETCH_LIMIT }, signal),
    listFoodIngredientCategories(),
  ]);
  return {
    items: page.ingredients.map((ingredient) => ({
      ingredient,
      categoryName:
        categories.find((category) => category.code === ingredient.categoryCode)?.name ?? null,
    })),
    hasMore: page.nextCursor !== null,
  };
};
