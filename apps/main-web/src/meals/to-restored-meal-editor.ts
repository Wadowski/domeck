// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { addIngredientToDraft } from "./add-ingredient-to-draft.js";
import { readMealEditorSnapshot } from "./read-meal-editor-snapshot.js";
import type { MealEditorSnapshot } from "./types.js";

export const toRestoredMealEditor = (
  mealId: string | undefined,
  state: unknown,
  created: FoodIngredient | undefined,
): MealEditorSnapshot | undefined => {
  const snapshot = readMealEditorSnapshot(state);
  if (snapshot === undefined || snapshot.mealId !== mealId) {
    return undefined;
  }
  if (created === undefined) {
    return snapshot;
  }
  return { ...snapshot, draft: addIngredientToDraft(snapshot.draft, created) };
};
