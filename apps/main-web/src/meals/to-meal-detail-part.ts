// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealVersion, MealDetailPart } from "./types.js";

export const toMealDetailPart = (
  parts: FoodMealVersion["parts"],
  mealId: string,
): MealDetailPart | undefined => {
  const part = parts.find((candidate) => candidate.mealId === mealId);
  return part === undefined
    ? undefined
    : { servings: part.servings, mealServings: part.mealServings, archived: part.archived };
};
