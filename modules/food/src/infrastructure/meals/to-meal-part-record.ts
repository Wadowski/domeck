// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPartRecord, MealVersionRow } from "../../types.js";
import { toMealTranslations } from "./to-meal-translations.js";

export const toMealPartRecord = (row: MealVersionRow["parts"][number]): MealPartRecord => ({
  mealId: row.partMealId,
  servings: row.servings,
  mealServings: row.partMeal.currentVersion.servings,
  title: row.partMeal.currentVersion.title,
  translations: toMealTranslations(row.partMeal.currentVersion.translations),
  archived: row.partMeal.archivedAt !== null,
});
