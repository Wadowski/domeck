// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealSearchHit, SearchSource } from "../types.js";
import { openMealResult } from "./open-meal-result.js";
import { searchMeals } from "./search-meals.js";
import { toMealResultItem } from "./to-meal-result-item.js";

export const mealsSource: SearchSource<MealSearchHit> = {
  id: "meals",
  labelTextId: "shell.search.groups.meals",
  search: searchMeals,
  toResultItem: toMealResultItem,
  open: openMealResult,
};
