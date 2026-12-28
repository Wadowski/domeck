// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MealIngredientLine } from "@offgrid/ui";
import { mealIngredientsListStyle } from "../meal-ingredients-card/styles.js";
import type { MealIngredientLinesProps } from "./types.js";

export const MealIngredientLines = ({ ingredients }: MealIngredientLinesProps) => (
  <ul style={mealIngredientsListStyle}>
    {ingredients.map((ingredient, index) => (
      <MealIngredientLine
        key={`${ingredient.ingredientId}-${index}`}
        name={ingredient.name}
        quantityLabel={String(ingredient.displayQuantity)}
        unitLabel={ingredient.displayUnitLabel}
      />
    ))}
  </ul>
);
