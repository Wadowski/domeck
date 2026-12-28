// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webFoodClient } from "../api/web-api-client.js";
import { loadFoodReferenceData } from "../food/food-api.js";
import { loadIngredientsById } from "./load-ingredients-by-id.js";
import { loadVersionHistory } from "./load-version-history.js";
import { toMealDetailGroups } from "./to-meal-detail-groups.js";
import { toMealDetails } from "./to-meal-details.js";
import { toMealNutritionView } from "./to-meal-nutrition-view.js";
import type { MealDetailsPageData } from "./types.js";

export const loadMealDetailsPage = async (
  mealId: string,
  language: string,
): Promise<MealDetailsPageData> => {
  const meal = await webFoodClient.getMeal(mealId);
  const version = meal.currentVersion;
  const hasParts = version.parts.length > 0;
  const [composition, versions, nutrition, reference] = await Promise.all([
    hasParts ? webFoodClient.getMealComposition(mealId, meal.currentVersionNumber) : undefined,
    loadVersionHistory(mealId, meal.currentVersionNumber, language),
    webFoodClient.getMealVersionNutrition(mealId, meal.currentVersionNumber),
    loadFoodReferenceData(),
  ]);
  const ingredientsById = await loadIngredientsById([
    ...version.ingredients,
    ...(composition?.groups.flatMap((group) => group.ingredients) ?? []),
  ]);
  const details = toMealDetails(version, ingredientsById);
  return {
    details:
      composition === undefined
        ? details
        : {
            ...details,
            groups: toMealDetailGroups(composition, version.parts, ingredientsById),
          },
    versions,
    nutrition: toMealNutritionView(nutrition, reference),
  };
};
