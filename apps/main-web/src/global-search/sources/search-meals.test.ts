// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchFoodMeals } from "../../food/food-api.js";
import { searchMeals } from "./search-meals.js";

vi.mock("../../food/food-api.js", () => ({
  searchFoodMeals: vi.fn(),
}));

const signal = new AbortController().signal;

const answerWith = (nextCursor: string | null): void => {
  vi.mocked(searchFoodMeals).mockResolvedValue({ meals: [], nextCursor } as never);
};

describe("searchMeals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("searches meals that are not archived with the fetch limit", async () => {
    answerWith(null);

    await searchMeals("lentil", signal);

    expect(searchFoodMeals).toHaveBeenCalledWith({ q: "lentil", limit: 25 }, signal);
  });

  it.each([
    [null, false],
    ["next-page", true],
  ])("reads more results from the next cursor %s", async (nextCursor, hasMore) => {
    answerWith(nextCursor);

    expect(await searchMeals("lentil", signal)).toEqual({ items: [], hasMore });
  });

  it("searches a query of 100 characters", async () => {
    answerWith(null);

    await searchMeals("a".repeat(100), signal);

    expect(searchFoodMeals).toHaveBeenCalledTimes(1);
  });

  it("returns no meals without searching for a query over 100 characters", async () => {
    expect(await searchMeals("a".repeat(101), signal)).toEqual({ items: [], hasMore: false });
    expect(searchFoodMeals).not.toHaveBeenCalled();
  });

  it("passes on a failed search", async () => {
    vi.mocked(searchFoodMeals).mockRejectedValue(new Error("unavailable"));

    await expect(searchMeals("lentil", signal)).rejects.toThrow("unavailable");
  });
});
