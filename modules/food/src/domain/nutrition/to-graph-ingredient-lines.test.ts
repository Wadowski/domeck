// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealGraphIngredientLine, MealGraphNutritionEntry } from "../../types.js";
import { toGraphIngredientLines } from "./to-graph-ingredient-lines.js";

const flour: MealGraphIngredientLine = {
  quantity: { toNumber: () => 200 },
  ingredient: {
    unit: "g",
    nutrients: [{ nutrientCode: "energy", amount: { toNumber: () => 364 } }],
    allergens: [{ allergenCode: "gluten" }],
    dietTypes: [{ dietTypeCode: "vegan" }],
  },
};

const egg: MealGraphIngredientLine = {
  quantity: { toNumber: () => 2 },
  ingredient: {
    unit: "piece",
    nutrients: [{ nutrientCode: "protein", amount: { toNumber: () => 13 } }],
    allergens: [{ allergenCode: "egg" }],
    dietTypes: [],
  },
};

describe("toGraphIngredientLines", () => {
  it("maps each ingredient with its quantity scaled by the entry factor", () => {
    const entries: MealGraphNutritionEntry[] = [
      { factor: 1, node: { ingredients: [egg] } },
      { factor: 0.5, node: { ingredients: [flour] } },
    ];

    expect(toGraphIngredientLines(entries)).toEqual([
      {
        quantity: 2,
        unit: "piece",
        nutrients: [{ code: "protein", amount: 13 }],
        allergenCodes: ["egg"],
        dietTypeCodes: [],
      },
      {
        quantity: 100,
        unit: "g",
        nutrients: [{ code: "energy", amount: 364 }],
        allergenCodes: ["gluten"],
        dietTypeCodes: ["vegan"],
      },
    ]);
  });

  it("returns no lines when no entry has ingredients", () => {
    expect(toGraphIngredientLines([{ factor: 1, node: { ingredients: [] } }])).toEqual([]);
  });
});
