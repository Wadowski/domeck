// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealComposition } from "@offgrid/contracts";
import type { FoodIngredient } from "../food/types.js";
import { toMealDetailIngredient } from "./to-meal-detail-ingredient.js";
import { toMealDetailStep } from "./to-meal-detail-step.js";
import type { FoodMealVersion, MealDetailGroup, MealDetailPart } from "./types.js";

const toPart = (parts: FoodMealVersion["parts"], mealId: string): MealDetailPart | undefined => {
  const part = parts.find((candidate) => candidate.mealId === mealId);
  return part === undefined
    ? undefined
    : { servings: part.servings, mealServings: part.mealServings, archived: part.archived };
};

export const toMealDetailGroups = (
  composition: FoodMealComposition,
  parts: FoodMealVersion["parts"],
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): readonly MealDetailGroup[] =>
  composition.groups.map((group) => {
    const part = group.own ? undefined : toPart(parts, group.mealId);
    return {
      mealId: group.mealId,
      title: group.title,
      own: group.own,
      ...(part === undefined ? {} : { part }),
      ingredients: group.ingredients.map((line) => toMealDetailIngredient(ingredientsById, line)),
      steps: group.steps.map(toMealDetailStep),
    };
  });
