// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findVersionsIncludingMeals } from "../../infrastructure/meals/find-versions-including-meals.js";
import { lockMealLinks } from "../../infrastructure/meals/lock-meal-links.js";
import { findVersionIdsUsingIngredient } from "../../infrastructure/nutrition/find-version-ids-using-ingredient.js";
import type { MealVersionRef } from "../../types.js";
import { recomputeNutritionOfVersions } from "./recompute-nutrition-of-versions.js";

export const recomputeNutritionForIngredient = async (
  tx: ModuleTransaction,
  ingredientId: string,
): Promise<void> => {
  await lockMealLinks(tx);
  const usingVersions = await tx.foodMealVersion.findMany({
    where: { id: { in: await findVersionIdsUsingIngredient(tx, ingredientId) } },
    select: { id: true, servings: true, mealId: true },
  });
  const affected = new Map<string, MealVersionRef>();
  for (const version of usingVersions) {
    affected.set(version.id, { id: version.id, servings: version.servings });
  }
  const mealIds = [...new Set(usingVersions.map((version) => version.mealId))];
  for (const including of await findVersionsIncludingMeals(tx, mealIds)) {
    affected.set(including.id, including);
  }
  await recomputeNutritionOfVersions(tx, [...affected.values()]);
};
