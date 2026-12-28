// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { computeMealVersionNutrition } from "../../domain/nutrition/compute-meal-version-nutrition.js";
import { toGraphIngredientLines } from "../../domain/nutrition/to-graph-ingredient-lines.js";
import { loadMealGraphs } from "../../infrastructure/meals/load-meal-graphs.js";
import { upsertVersionNutrition } from "../../infrastructure/nutrition/upsert-version-nutrition.js";
import type { MealVersionRef } from "../../types.js";

export const recomputeNutritionOfVersions = async (
  tx: ModuleTransaction,
  versions: readonly MealVersionRef[],
): Promise<void> => {
  if (versions.length === 0) {
    return;
  }
  const graphs = await loadMealGraphs(
    tx,
    versions.map((version) => version.id),
  );
  for (const version of versions) {
    const entries = graphs.get(version.id) ?? [];
    const value = computeMealVersionNutrition(version.servings, toGraphIngredientLines(entries));
    await upsertVersionNutrition(tx, version.id, value);
  }
};
