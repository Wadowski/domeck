// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientSearchHit, SearchSource } from "../types.js";
import { openIngredientResult } from "./open-ingredient-result.js";
import { searchIngredients } from "./search-ingredients.js";
import { toIngredientResultItem } from "./to-ingredient-result-item.js";

export const ingredientsSource: SearchSource<IngredientSearchHit> = {
  id: "ingredients",
  labelTextId: "shell.search.groups.ingredients",
  search: searchIngredients,
  toResultItem: toIngredientResultItem,
  open: openIngredientResult,
};
