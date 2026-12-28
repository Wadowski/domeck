// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLocation, useNavigate } from "react-router-dom";
import { NEW_INGREDIENT_PATH } from "../../food/constants.js";
import type { MealEditorSnapshot } from "../../meals/types.js";

export const useCreateMissingIngredient = (
  snapshot: MealEditorSnapshot,
): ((ingredientName: string) => Promise<void>) => {
  const navigate = useNavigate();
  const location = useLocation();

  return async (ingredientName) => {
    await navigate(location.pathname, { replace: true, state: { mealEditorSnapshot: snapshot } });
    await navigate(NEW_INGREDIENT_PATH, {
      state: { ingredientName, returnsToMealEditor: true },
    });
  };
};
