// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findVersionsIncludingMeal } from "../../infrastructure/meals/find-versions-including-meal.js";
import { findVersionIdsUsingIngredient } from "../../infrastructure/nutrition/find-version-ids-using-ingredient.js";
import { recomputeNutritionOfVersions } from "./recompute-nutrition-of-versions.js";

export const recomputeNutritionForIngredient = async (
  tx: ModuleTransaction,
  ingredientId: string,
): Promise<void> => {
  const usingVersions = await tx.foodMealVersion.findMany({
    where: { id: { in: await findVersionIdsUsingIngredient(tx, ingredientId) } },
    select: { id: true, servings: true, mealId: true },
  });
  const affected = new Map<string, { id: string; servings: number }>();
  for (const version of usingVersions) {
    affected.set(version.id, { id: version.id, servings: version.servings });
    for (const including of await findVersionsIncludingMeal(tx, version.mealId)) {
      affected.set(including.id, including);
    }
  }
  await recomputeNutritionOfVersions(tx, [...affected.values()]);
};
