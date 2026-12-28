// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { readNewIngredientRouteState } from "./read-new-ingredient-route-state.js";

describe("readNewIngredientRouteState", () => {
  it("reads a valid route state", () => {
    expect(
      readNewIngredientRouteState({ ingredientName: "Quinoa", returnsToMealEditor: true }),
    ).toEqual({ ingredientName: "Quinoa", returnsToMealEditor: true });
  });

  it("falls back to an empty state when there is no route state", () => {
    expect(readNewIngredientRouteState(null)).toEqual({
      ingredientName: "",
      returnsToMealEditor: false,
    });
  });

  it("falls back to an empty state when the fields have the wrong types", () => {
    expect(readNewIngredientRouteState({ ingredientName: 42, returnsToMealEditor: "yes" })).toEqual(
      { ingredientName: "", returnsToMealEditor: false },
    );
  });

  it("falls back to an empty state when the name is longer than 100 characters", () => {
    expect(
      readNewIngredientRouteState({ ingredientName: "a".repeat(101), returnsToMealEditor: false }),
    ).toEqual({ ingredientName: "", returnsToMealEditor: false });
  });
});
