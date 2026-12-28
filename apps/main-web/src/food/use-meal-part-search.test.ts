// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { searchFoodMeals } from "./food-api.js";
import { useMealPartSearch } from "./use-meal-part-search.js";

vi.mock("./food-api.js", () => ({
  searchFoodMeals: vi.fn(),
}));

describe("useMealPartSearch", () => {
  it("reports loading while the query and the debounced term differ, before any request", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue({ meals: [] } as never);

    const { result, rerender } = renderHook(
      ({ query }: { query: string }) => useMealPartSearch({ query, excludedMealIds: [] }),
      { initialProps: { query: "" } },
    );
    expect(result.current.status).toBe("ready");

    rerender({ query: "tom" });

    expect(result.current.status).toBe("loading");
    expect(searchFoodMeals).not.toHaveBeenCalled();

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(searchFoodMeals).toHaveBeenCalledWith(
      expect.objectContaining({ q: "tom" }),
      expect.any(AbortSignal),
    );
  });
});
