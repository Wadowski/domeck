// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import { IngredientsPage } from "./ingredients-page.js";

vi.mock("../../food/use-food-reference-data.js", () => ({
  useFoodReferenceData: vi.fn(),
}));

vi.mock("../../food/use-ingredient-search.js", () => ({
  useIngredientSearch: vi.fn(),
}));

const SEARCH_TEXT = "  Quinoa  ";

const searchState = (overrides: Record<string, unknown>) =>
  ({
    ingredients: [],
    status: "ready",
    hasMore: false,
    loadingMore: false,
    isCatalogEmpty: false,
    loadMore: vi.fn(async () => undefined),
    reload: vi.fn(async () => undefined),
    ...overrides,
  }) as unknown as ReturnType<typeof useIngredientSearch>;

const ProbeRoute = () => {
  const location = useLocation();
  return <pre data-testid="probe-state">{JSON.stringify(location.state)}</pre>;
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/meals/ingredients"]}>
      <Routes>
        <Route path="/meals/ingredients" element={<IngredientsPage />} />
        <Route path="/meals/ingredients/new" element={<ProbeRoute />} />
      </Routes>
    </MemoryRouter>,
  );

const typeSearch = (text: string) => {
  fireEvent.change(screen.getByTestId("ingredient-search"), { target: { value: text } });
};

describe("IngredientsPage no-match state", () => {
  beforeEach(() => {
    vi.mocked(useFoodReferenceData).mockReturnValue({
      reference: undefined,
      status: "ready",
      reload: vi.fn(async () => undefined),
    } as unknown as ReturnType<typeof useFoodReferenceData>);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("offers to create the ingredient when the search finds nothing", () => {
    vi.mocked(useIngredientSearch).mockReturnValue(searchState({ status: "ready" }));
    renderPage();
    typeSearch(SEARCH_TEXT);
    expect(screen.getByTestId("missing-ingredient-create")).toBeTruthy();
    expect(screen.getByText("No ingredients match your search")).toBeTruthy();
  });

  it("opens the new ingredient form with the trimmed search text", () => {
    vi.mocked(useIngredientSearch).mockReturnValue(searchState({ status: "ready" }));
    renderPage();
    typeSearch(SEARCH_TEXT);
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));
    expect(screen.getByTestId("probe-state").textContent).toBe(
      JSON.stringify({ ingredientName: "Quinoa", returnsToMealEditor: false }),
    );
  });

  it("shows no offer while the search is loading", () => {
    vi.mocked(useIngredientSearch).mockReturnValue(searchState({ status: "loading" }));
    renderPage();
    typeSearch(SEARCH_TEXT);
    expect(screen.queryByTestId("missing-ingredient-create")).toBeNull();
  });

  it("shows no offer when the search failed", () => {
    vi.mocked(useIngredientSearch).mockReturnValue(searchState({ status: "failed" }));
    renderPage();
    typeSearch(SEARCH_TEXT);
    expect(screen.queryByTestId("missing-ingredient-create")).toBeNull();
  });
});
