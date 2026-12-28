// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphNutritionEntry } from "../../types.js";
import type { NutritionIngredientLine, NutritionUnit } from "./compute-meal-version-nutrition.js";

export const toGraphIngredientLines = (
  entries: readonly MealGraphNutritionEntry[],
): NutritionIngredientLine[] =>
  entries.flatMap(({ factor, node }) =>
    node.ingredients.map((line) => ({
      quantity: line.quantity.toNumber() * factor,
      unit: line.ingredient.unit as NutritionUnit,
      nutrients: line.ingredient.nutrients.map((nutrient) => ({
        code: nutrient.nutrientCode,
        amount: nutrient.amount.toNumber(),
      })),
      allergenCodes: line.ingredient.allergens.map((allergen) => allergen.allergenCode),
      dietTypeCodes: line.ingredient.dietTypes.map((dietType) => dietType.dietTypeCode),
    })),
  );
