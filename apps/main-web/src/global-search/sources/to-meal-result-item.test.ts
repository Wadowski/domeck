// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealSearchHit } from "../types.js";
import { toMealResultItem } from "./to-meal-result-item.js";

const MEAL_ID = "5c1e7a90-2b4d-4f6a-8c3e-9d0f1a2b3c4d";

describe("toMealResultItem", () => {
  it("shows a meal by the title of its current version, and opens the meal", () => {
    const meal = { id: MEAL_ID, currentVersion: { title: "Lentil soup" } } as MealSearchHit;

    expect(toMealResultItem(meal)).toEqual({
      sourceId: "meals",
      key: `meals:${MEAL_ID}`,
      title: "Lentil soup",
      subtitle: null,
      iconKind: "meal",
      target: { kind: "meal", mealId: MEAL_ID },
    });
  });
});
