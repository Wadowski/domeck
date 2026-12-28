// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { SearchNavigation, SearchResultItem } from "../types.js";
import { openIngredientResult } from "./open-ingredient-result.js";

const ingredientItem: SearchResultItem = {
  sourceId: "ingredients",
  key: "ingredients:ingredient-1",
  title: "Rolled oats",
  subtitle: { kind: "text", value: "Grains" },
  iconKind: "ingredient",
  target: { kind: "ingredient", ingredientId: "ingredient-1" },
};

const navigationSpy = () => {
  const navigateTo = vi.fn<(path: string) => void>();
  const navigation: SearchNavigation = { openEvent: vi.fn(), navigateTo };
  return { navigation, navigateTo };
};

describe("openIngredientResult", () => {
  it("navigates to the ingredient page", () => {
    const { navigation, navigateTo } = navigationSpy();

    openIngredientResult(ingredientItem, navigation);

    expect(navigateTo).toHaveBeenCalledWith("/meals/ingredients/ingredient-1");
  });

  it("ignores a result that is not an ingredient", () => {
    const { navigation, navigateTo } = navigationSpy();

    openIngredientResult(
      { ...ingredientItem, target: { kind: "meal", mealId: "meal-1" } },
      navigation,
    );

    expect(navigateTo).not.toHaveBeenCalled();
  });
});
