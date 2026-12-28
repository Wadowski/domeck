// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createdIngredientHandoff } from "../../food/created-ingredient-handoff.js";
import { readNewMealState } from "../../food/read-new-meal-state.js";
import { toRestoredMealEditor } from "../../meals/to-restored-meal-editor.js";
import type { MealEditorSnapshot } from "../../meals/types.js";

export const useRestoredMealEditor = (
  mealId: string | undefined,
): MealEditorSnapshot | undefined => {
  const navigate = useNavigate();
  const location = useLocation();
  const [restored] = useState(() =>
    toRestoredMealEditor(mealId, location.state, createdIngredientHandoff.ingredient),
  );

  useEffect(() => {
    createdIngredientHandoff.ingredient = undefined;
    if (restored !== undefined) {
      void navigate(location.pathname, {
        replace: true,
        state: readNewMealState(location.state) ?? null,
      });
    }
  }, []);

  return restored;
};
