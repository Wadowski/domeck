// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toDraftLine } from "./to-draft-line.js";
import type { MealDraft } from "./types.js";

export const addIngredientToDraft = (draft: MealDraft, ingredient: FoodIngredient): MealDraft => ({
  ...draft,
  ingredients: [...draft.ingredients, toDraftLine(ingredient)],
  names: new Map(draft.names).set(ingredient.id, ingredient.name),
});
