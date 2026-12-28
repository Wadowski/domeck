// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealDraft } from "./to-meal-draft.js";
import type { EditableMeal } from "./types.js";

const mealId = "7f1c2d3e-0000-4000-8000-000000000006";

const editable = (parts: EditableMeal["values"]["parts"]): EditableMeal => ({
  values: {
    title: "Soup",
    description: "",
    servings: 2,
    ingredients: [],
    parts,
    steps: [],
  },
  names: new Map(),
  baseVersion: 1,
  owned: true,
});

describe("toMealDraft", () => {
  it("turns the stored servings of each part into text for the input", () => {
    const draft = toMealDraft(
      editable([{ mealId, title: "Stock", servings: 3, mealServings: 5, archived: true }]),
    );

    expect(draft.parts).toEqual([
      { mealId, title: "Stock", servings: "3", mealServings: 5, archived: true },
    ]);
  });
});
