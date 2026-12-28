// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { IngredientSearchHit } from "../types.js";
import { toIngredientResultItem } from "./to-ingredient-result-item.js";

const INGREDIENT_ID = "3f8a2c10-7d4e-4b9a-9c1f-2e5d6a7b8c9d";

const ingredientHit = (categoryName: string | null): IngredientSearchHit => ({
  ingredient: {
    id: INGREDIENT_ID,
    name: "Rolled oats",
    categoryCode: "grains",
  } as IngredientSearchHit["ingredient"],
  categoryName,
});

describe("toIngredientResultItem", () => {
  it("shows an ingredient by its name, with its category name as subtitle", () => {
    expect(toIngredientResultItem(ingredientHit("Grains"))).toEqual({
      sourceId: "ingredients",
      key: `ingredients:${INGREDIENT_ID}`,
      title: "Rolled oats",
      subtitle: { kind: "text", value: "Grains" },
      iconKind: "ingredient",
      target: { kind: "ingredient", ingredientId: INGREDIENT_ID },
    });
  });

  it("shows no subtitle when the category name is unknown", () => {
    expect(toIngredientResultItem(ingredientHit(null)).subtitle).toBeNull();
  });
});
