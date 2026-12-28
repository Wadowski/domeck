// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createdIngredientHandoff } from "../../food/created-ingredient-handoff.js";
import type { FoodIngredient, FoodReferenceData } from "../../food/types.js";
import { NewIngredientPage } from "./new-ingredient-page.js";

const mocks = vi.hoisted(() => ({
  createFoodIngredient: vi.fn(),
}));

vi.mock("../../food/food-api.js", () => ({
  createFoodIngredient: mocks.createFoodIngredient,
}));

vi.mock("../../food/use-food-reference-data.js", () => ({
  useFoodReferenceData: () => ({
    reference: REFERENCE,
    status: "ready",
    reload: vi.fn(),
  }),
}));

const REFERENCE: FoodReferenceData = {
  nutrients: [{ code: "energy", group: "macro", unit: "kcal", name: "Energy" }],
  allergens: [],
  dietTypes: [],
  categories: [{ code: "grains", name: "Grains" }],
};

const CREATED = { id: "ingredient-quinoa", name: "Quinoa" } as unknown as FoodIngredient;

const originalMatchMedia = window.matchMedia;

const renderAt = (entries: Parameters<typeof MemoryRouter>[0]["initialEntries"], index = 0) =>
  render(
    <MemoryRouter initialEntries={entries} initialIndex={index}>
      <Routes>
        <Route path="/meals/new" element={<div>meal editor</div>} />
        <Route path="/meals/ingredients" element={<div>ingredient list</div>} />
        <Route path="/meals/ingredients/new" element={<NewIngredientPage />} />
      </Routes>
    </MemoryRouter>,
  );

const BrowserBackProbe = () => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => void navigate(-1)}>
      browser back
    </button>
  );
};

const createInFlight = () => {
  let resolveCreate: ((ingredient: FoodIngredient) => void) | undefined;
  mocks.createFoodIngredient.mockReturnValueOnce(
    new Promise<FoodIngredient>((resolve) => {
      resolveCreate = resolve;
    }),
  );
  return (ingredient: FoodIngredient) => resolveCreate?.(ingredient);
};

const fillCategory = () =>
  fireEvent.change(screen.getByTestId("ingredient-category-select"), {
    target: { value: "grains" },
  });

describe("NewIngredientPage", () => {
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    mocks.createFoodIngredient.mockResolvedValue(CREATED);
  });

  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
    createdIngredientHandoff.ingredient = undefined;
    mocks.createFoodIngredient.mockReset();
  });

  describe("when opened from the meal editor", () => {
    const editorThenForm = [
      "/meals/new",
      {
        pathname: "/meals/ingredients/new",
        state: { ingredientName: "Quinoa", returnsToMealEditor: true },
      },
    ] as const;

    it("prefills the name with the searched text", () => {
      renderAt([...editorThenForm], 1);

      expect(screen.getByTestId("ingredient-name-input")).toHaveValue("Quinoa");
    });

    it("returns to the editor after saving and hands over the created ingredient", async () => {
      renderAt([...editorThenForm], 1);
      fillCategory();

      fireEvent.submit(screen.getByTestId("ingredient-form"));

      expect(await screen.findByText("meal editor")).toBeInTheDocument();
      expect(createdIngredientHandoff.ingredient).toBe(CREATED);
    });

    it("returns to the editor from the back button without a handoff", async () => {
      renderAt([...editorThenForm], 1);

      fireEvent.click(screen.getByTestId("ingredient-back"));

      expect(await screen.findByText("meal editor")).toBeInTheDocument();
      expect(createdIngredientHandoff.ingredient).toBeUndefined();
      expect(mocks.createFoodIngredient).not.toHaveBeenCalled();
    });

    it("does not hand over or navigate when the person leaves while saving", async () => {
      const finishCreate = createInFlight();
      render(
        <MemoryRouter
          initialEntries={[
            "/meals/ingredients",
            "/meals/new",
            {
              pathname: "/meals/ingredients/new",
              state: { ingredientName: "Quinoa", returnsToMealEditor: true },
            },
          ]}
          initialIndex={2}
        >
          <Routes>
            <Route path="/meals/ingredients" element={<div>ingredient list</div>} />
            <Route path="/meals/new" element={<div>meal editor</div>} />
            <Route
              path="/meals/ingredients/new"
              element={
                <>
                  <NewIngredientPage />
                  <BrowserBackProbe />
                </>
              }
            />
          </Routes>
        </MemoryRouter>,
      );
      fillCategory();
      fireEvent.submit(screen.getByTestId("ingredient-form"));
      fireEvent.click(screen.getByRole("button", { name: "browser back" }));
      expect(await screen.findByText("meal editor")).toBeInTheDocument();

      await act(async () => {
        finishCreate(CREATED);
      });

      expect(screen.getByText("meal editor")).toBeInTheDocument();
      expect(screen.queryByText("ingredient list")).not.toBeInTheDocument();
      expect(createdIngredientHandoff.ingredient).toBeUndefined();
    });

    it("labels the back button as back to the meal", () => {
      renderAt([...editorThenForm], 1);

      expect(screen.getByTestId("ingredient-back")).toHaveTextContent("Back to meal");
    });
  });

  describe("when opened without route state", () => {
    it("saves and goes to the ingredient list without a handoff", async () => {
      renderAt(["/meals/ingredients/new"]);
      fireEvent.change(screen.getByTestId("ingredient-name-input"), {
        target: { value: "Oats" },
      });
      fillCategory();

      fireEvent.submit(screen.getByTestId("ingredient-form"));

      expect(await screen.findByText("ingredient list")).toBeInTheDocument();
      expect(mocks.createFoodIngredient).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(createdIngredientHandoff.ingredient).toBeUndefined());
    });

    it("labels the back button as the ingredients heading", () => {
      renderAt(["/meals/ingredients/new"]);

      expect(screen.getByTestId("ingredient-back")).toHaveTextContent("Ingredients");
    });
  });
});
