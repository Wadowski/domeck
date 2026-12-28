// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import {
  computeMealVersionNutrition,
  type ComputedMealVersionNutrition,
} from "../../domain/nutrition/compute-meal-version-nutrition.js";
import { toGraphIngredientLines } from "../../domain/nutrition/to-graph-ingredient-lines.js";
import { loadMealGraph } from "../../infrastructure/meals/load-meal-graph.js";
import { lockMealLinks } from "../../infrastructure/meals/lock-meal-links.js";
import { upsertVersionNutrition } from "../../infrastructure/nutrition/upsert-version-nutrition.js";

export const computeVersionNutrition = async (
  tx: ModuleTransaction,
  mealVersionId: string,
  servings: number,
): Promise<ComputedMealVersionNutrition> => {
  await lockMealLinks(tx);
  const entries = await loadMealGraph(tx, mealVersionId);
  const value = computeMealVersionNutrition(servings, toGraphIngredientLines(entries));
  await upsertVersionNutrition(tx, mealVersionId, value);
  return value;
};
