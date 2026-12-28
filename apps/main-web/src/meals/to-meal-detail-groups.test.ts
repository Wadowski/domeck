// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FoodIngredient } from "../food/types.js";
import { toMealDetailGroups } from "./to-meal-detail-groups.js";

const ingredient = (id: string, name: string) =>
  [id, { id, name, unit: "g" } as unknown as FoodIngredient] as const;

const ingredientsById = new Map([ingredient("tomato", "Tomatoes"), ingredient("basil", "Basil")]);

const composition = {
  groups: [
    {
      mealId: "sauce",
      title: "Tomato sauce",
      own: false,
      ingredients: [{ ingredientId: "tomato", quantity: 200, note: null, optional: false }],
      steps: [
        {
          instruction: "Simmer",
          durationMinutes: null,
          prepLeadTimeMinutes: 720,
          prepLabel: "Thaw",
        },
      ],
    },
    {
      mealId: "pasta",
      title: "Pasta night",
      own: true,
      ingredients: [{ ingredientId: "basil", quantity: 5, note: null, optional: true }],
      steps: [
        { instruction: "Tear", durationMinutes: null, prepLeadTimeMinutes: null, prepLabel: null },
      ],
    },
  ],
};

const parts = [
  { mealId: "sauce", title: "Tomato sauce", servings: 3, mealServings: 6, archived: true },
];

describe("toMealDetailGroups", () => {
  it("keeps the group order and maps lines and steps with their names", () => {
    const groups = toMealDetailGroups(composition, parts, ingredientsById);

    expect(groups.map((group) => [group.mealId, group.own])).toEqual([
      ["sauce", false],
      ["pasta", true],
    ]);
    expect(groups[0]?.ingredients).toEqual([
      { ingredientId: "tomato", name: "Tomatoes", displayQuantity: 200, displayUnitLabel: "g" },
    ]);
    expect(groups[0]?.steps).toEqual([
      { instruction: "Simmer", prep: { leadTimeHours: 12, prepLabel: "Thaw" } },
    ]);
    expect(groups[1]?.steps).toEqual([{ instruction: "Tear" }]);
  });

  it("gives a direct part its servings and archived state, and the own group none", () => {
    const groups = toMealDetailGroups(composition, parts, ingredientsById);

    expect(groups[0]?.part).toEqual({ servings: 3, mealServings: 6, archived: true });
    expect(groups[1]?.part).toBeUndefined();
  });
});
