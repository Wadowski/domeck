// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { toMealComposition } from "../../domain/meals/to-meal-composition.js";
import { loadMealGraph } from "../../infrastructure/meals/load-meal-graph.js";
import type { FoodLocale, MealCompositionGroup } from "../../types.js";
import { getFoodMealVersion } from "./get-food-meal-version.js";

export const getFoodMealComposition = async (
  db: ModuleDatabase,
  mealId: string,
  versionNumber: number,
  locale: FoodLocale,
): Promise<MealCompositionGroup[]> => {
  const version = await getFoodMealVersion(db, mealId, versionNumber);
  return toMealComposition(await loadMealGraph(db, version.id), locale);
};
