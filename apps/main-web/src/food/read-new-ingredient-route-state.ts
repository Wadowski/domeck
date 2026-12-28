// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EMPTY_NEW_INGREDIENT_ROUTE_STATE } from "./constants.js";
import { newIngredientRouteStateSchema } from "./new-ingredient-route-state-schema.js";
import type { NewIngredientRouteState } from "./types.js";

export const readNewIngredientRouteState = (state: unknown): NewIngredientRouteState => {
  const parsed = newIngredientRouteStateSchema.safeParse(state);
  return parsed.success ? parsed.data : EMPTY_NEW_INGREDIENT_ROUTE_STATE;
};
