// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPartCandidate } from "../food/types.js";
import type { DraftMealPart } from "./types.js";

export const toDraftMealPart = ({ mealId, title, servings }: MealPartCandidate): DraftMealPart => ({
  mealId,
  title,
  servings: String(servings),
  mealServings: servings,
  archived: false,
});
