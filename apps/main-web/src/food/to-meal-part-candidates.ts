// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealSearchResult, MealPartCandidate } from "./types.js";

export const toMealPartCandidates = (
  meals: readonly FoodMealSearchResult[],
  excludedMealIds: readonly string[],
): readonly MealPartCandidate[] =>
  meals
    .filter((meal) => meal.archivedAt === null && !excludedMealIds.includes(meal.id))
    .map((meal) => ({
      mealId: meal.id,
      title: meal.currentVersion.title,
      servings: meal.currentVersion.servings,
    }));
