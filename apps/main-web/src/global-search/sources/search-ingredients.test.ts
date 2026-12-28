// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { listFoodIngredientCategories, searchFoodIngredients } from "../../food/food-api.js";
import { searchIngredients } from "./search-ingredients.js";

vi.mock("../../food/food-api.js", () => ({
  searchFoodIngredients: vi.fn(),
  listFoodIngredientCategories: vi.fn(),
}));

const signal = new AbortController().signal;

const INGREDIENT = {
  id: "ingredient-1",
  name: "Rolled oats",
  categoryCode: "grains",
};

const answerWith = (nextCursor: string | null, ingredients: unknown[] = []): void => {
  vi.mocked(searchFoodIngredients).mockResolvedValue({ ingredients, nextCursor } as never);
  vi.mocked(listFoodIngredientCategories).mockResolvedValue({
    categories: [{ code: "grains", name: "Grains" }],
  } as never);
};

describe("searchIngredients", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("searches ingredients with the fetch limit and the signal", async () => {
    answerWith(null);

    await searchIngredients("oat", signal);

    expect(searchFoodIngredients).toHaveBeenCalledWith({ q: "oat", limit: 25 }, signal);
  });

  it.each([
    [null, false],
    ["next-page", true],
  ])("reads more results from the next cursor %s", async (nextCursor, hasMore) => {
    answerWith(nextCursor);

    expect(await searchIngredients("oat", signal)).toEqual({ items: [], hasMore });
  });

  it("joins each ingredient with the name of its category", async () => {
    answerWith(null, [INGREDIENT]);

    expect(await searchIngredients("oat", signal)).toEqual({
      items: [{ ingredient: INGREDIENT, categoryName: "Grains" }],
      hasMore: false,
    });
  });

  it("gives no category name for an unknown category code", async () => {
    answerWith(null, [{ ...INGREDIENT, categoryCode: "unknown" }]);

    expect(await searchIngredients("oat", signal)).toEqual({
      items: [{ ingredient: { ...INGREDIENT, categoryCode: "unknown" }, categoryName: null }],
      hasMore: false,
    });
  });

  it("searches a query of 100 characters", async () => {
    answerWith(null);

    await searchIngredients("a".repeat(100), signal);

    expect(searchFoodIngredients).toHaveBeenCalledTimes(1);
  });

  it("returns no ingredients and calls no endpoint for a query over 100 characters", async () => {
    expect(await searchIngredients("a".repeat(101), signal)).toEqual({
      items: [],
      hasMore: false,
    });
    expect(searchFoodIngredients).not.toHaveBeenCalled();
    expect(listFoodIngredientCategories).not.toHaveBeenCalled();
  });

  it("passes on a failed ingredient search", async () => {
    vi.mocked(searchFoodIngredients).mockRejectedValue(new Error("unavailable"));
    vi.mocked(listFoodIngredientCategories).mockResolvedValue({ categories: [] } as never);

    await expect(searchIngredients("oat", signal)).rejects.toThrow("unavailable");
  });

  it("passes on a failed category load", async () => {
    vi.mocked(searchFoodIngredients).mockResolvedValue({
      ingredients: [],
      nextCursor: null,
    } as never);
    vi.mocked(listFoodIngredientCategories).mockRejectedValue(new Error("categories down"));

    await expect(searchIngredients("oat", signal)).rejects.toThrow("categories down");
  });
});
