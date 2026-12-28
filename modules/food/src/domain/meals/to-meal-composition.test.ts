// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MAX_INGREDIENT_QUANTITY } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import type { MealGraphEntry, MealGraphRow } from "../../types.js";
import { toMealComposition } from "./to-meal-composition.js";

const line = (ingredientId: string, quantity: number) => ({
  sortOrder: 0,
  ingredientId,
  quantity: { toNumber: () => quantity },
  note: null,
  optional: false,
  ingredient: {
    unit: "g",
    nutrients: [],
    allergens: [],
    dietTypes: [],
  },
});

const node = (overrides: Partial<MealGraphRow>): MealGraphRow => ({
  id: `${overrides.mealId ?? "version"}-version`,
  mealId: "meal",
  servings: 1,
  title: "Meal",
  meal: { archivedAt: null },
  ingredients: [],
  steps: [],
  translations: [],
  parts: [],
  ...overrides,
});

const step = (instruction: string) => ({
  instruction,
  durationMinutes: null,
  prepLeadTimeMinutes: null,
  prepLabel: null,
  sortOrder: 0,
});

describe("toMealComposition", () => {
  it("keeps the entry order, scales quantities and translates titles", () => {
    const entries: MealGraphEntry<MealGraphRow>[] = [
      {
        factor: 2,
        own: false,
        node: node({
          mealId: "sauce",
          title: "Sauce",
          translations: [{ locale: "pl", title: "Sos", description: null }],
          ingredients: [line("tomato", 0.0004)],
          steps: [step("Simmer")],
        }),
      },
      {
        factor: 1,
        own: true,
        node: node({
          mealId: "pasta",
          title: "Pasta",
          ingredients: [line("flour", 250.1234)],
        }),
      },
    ];

    expect(toMealComposition(entries, "pl")).toEqual([
      {
        mealId: "sauce",
        title: "Sos",
        own: false,
        ingredients: [{ ingredientId: "tomato", quantity: 0.001, note: null, optional: false }],
        steps: [
          {
            instruction: "Simmer",
            durationMinutes: null,
            prepLeadTimeMinutes: null,
            prepLabel: null,
          },
        ],
      },
      {
        mealId: "pasta",
        title: "Pasta",
        own: true,
        ingredients: [{ ingredientId: "flour", quantity: 250.123, note: null, optional: false }],
        steps: [],
      },
    ]);
  });

  it("clamps a scaled quantity to the contract maximum", () => {
    const entries: MealGraphEntry<MealGraphRow>[] = [
      {
        factor: 1000 * 1000,
        own: false,
        node: node({
          mealId: "stock",
          ingredients: [line("salt", 500)],
        }),
      },
    ];

    expect(toMealComposition(entries, "en")[0]?.ingredients[0]?.quantity).toBe(
      MAX_INGREDIENT_QUANTITY,
    );
  });

  it("omits groups with neither ingredients nor steps", () => {
    const entries: MealGraphEntry<MealGraphRow>[] = [
      { factor: 1, own: true, node: node({ mealId: "parent", parts: [] }) },
    ];

    expect(toMealComposition(entries, "en")).toEqual([]);
  });
});
