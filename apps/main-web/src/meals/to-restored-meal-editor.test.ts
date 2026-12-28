// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FoodIngredient } from "../food/types.js";
import { EMPTY_MEAL_DRAFT } from "./constants.js";
import { toRestoredMealEditor } from "./to-restored-meal-editor.js";
import type { MealDraft, MealEditorSnapshot } from "./types.js";

const draft: MealDraft = {
  ...EMPTY_MEAL_DRAFT,
  title: "Quinoa bowl",
  names: new Map([["rice", "Rice"]]),
  coverFileId: "file-1",
  parts: [{ mealId: "sauce", title: "Sauce", servings: "2", mealServings: 4, archived: true }],
  ingredients: [
    {
      ingredientId: "rice",
      quantity: "100",
      unitCode: "g",
      storedUnit: "g",
      optional: false,
      loaded: { quantity: "1", unitCode: "piece", storedQuantity: 100 },
    },
  ],
  steps: [{ instruction: "Cook", prep: { leadTimeHours: 1.5, prepLabel: "Soak" } }],
};

const snapshot: MealEditorSnapshot = {
  mealId: "meal-1",
  draft,
  owned: true,
  baseVersion: 3,
  savedTitle: "Quinoa",
};

const quinoa = {
  id: "quinoa",
  name: "Quinoa",
  unit: "g",
} as FoodIngredient;

const stateFor = (value: MealEditorSnapshot) => ({ mealEditorSnapshot: value });

describe("toRestoredMealEditor", () => {
  it("returns nothing when the router state holds no snapshot", () => {
    expect(toRestoredMealEditor("meal-1", null, undefined)).toBeUndefined();
    expect(toRestoredMealEditor("meal-1", { other: true }, quinoa)).toBeUndefined();
  });

  it("returns nothing when the snapshot belongs to another meal", () => {
    expect(toRestoredMealEditor("meal-2", stateFor(snapshot), undefined)).toBeUndefined();
    expect(toRestoredMealEditor(undefined, stateFor(snapshot), undefined)).toBeUndefined();
  });

  it("restores the snapshot unchanged when no ingredient was created", () => {
    expect(toRestoredMealEditor("meal-1", stateFor(snapshot), undefined)).toEqual(snapshot);
  });

  it("keeps the cover and the loaded quantities of the draft through the router state", () => {
    const restored = toRestoredMealEditor("meal-1", stateFor(snapshot), undefined);

    expect(restored?.draft.coverFileId).toBe("file-1");
    expect(restored?.draft.ingredients[0]?.loaded).toEqual({
      quantity: "1",
      unitCode: "piece",
      storedQuantity: 100,
    });
  });

  it("keeps the included meals of the draft through the router state", () => {
    const restored = toRestoredMealEditor("meal-1", stateFor(snapshot), quinoa);

    expect(restored?.draft.parts).toEqual(draft.parts);
  });

  it("adds the created ingredient to the restored draft", () => {
    const restored = toRestoredMealEditor("meal-1", stateFor(snapshot), quinoa);

    expect(restored?.draft.ingredients).toHaveLength(2);
    expect(restored?.draft.ingredients[1]).toMatchObject({
      ingredientId: "quinoa",
      storedUnit: "g",
      optional: false,
    });
  });

  it("keeps the title, the names map and the steps of the draft when adding", () => {
    const restored = toRestoredMealEditor("meal-1", stateFor(snapshot), quinoa);

    expect(restored?.draft.title).toBe("Quinoa bowl");
    expect(restored?.draft.steps).toEqual(draft.steps);
    expect(restored?.draft.names).toEqual(
      new Map([
        ["rice", "Rice"],
        ["quinoa", "Quinoa"],
      ]),
    );
  });

  it("keeps the owner, version and saved title of the snapshot", () => {
    const restored = toRestoredMealEditor("meal-1", stateFor(snapshot), quinoa);

    expect(restored).toMatchObject({
      mealId: "meal-1",
      owned: true,
      baseVersion: 3,
      savedTitle: "Quinoa",
    });
  });

  it("restores a new meal draft that has no meal id", () => {
    const newMeal: MealEditorSnapshot = { ...snapshot, mealId: undefined, baseVersion: undefined };

    expect(toRestoredMealEditor(undefined, stateFor(newMeal), undefined)).toEqual(newMeal);
  });
});
