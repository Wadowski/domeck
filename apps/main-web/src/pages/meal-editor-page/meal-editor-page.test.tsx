// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@offgrid/api-client";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { createdIngredientHandoff } from "../../food/created-ingredient-handoff.js";
import type { FoodIngredient } from "../../food/types.js";
import { readNewIngredientRouteState } from "../../food/read-new-ingredient-route-state.js";
import { MealEditorPage } from "./meal-editor-page.js";

const mocks = vi.hoisted(() => ({
  loadMealForEditing: vi.fn(),
  publishMealVersion: vi.fn(),
  createMeal: vi.fn(),
  forkMealVersion: vi.fn(),
  searchFoodMeals: vi.fn(),
  useIngredientSearch: vi.fn(),
}));

vi.mock("../../food/food-api.js", () => ({
  searchFoodMeals: mocks.searchFoodMeals,
}));

vi.mock("../../meals/load-meal-for-editing.js", () => ({
  loadMealForEditing: mocks.loadMealForEditing,
}));

vi.mock("../../api/web-api-client.js", () => ({
  webFoodClient: {
    publishMealVersion: mocks.publishMealVersion,
    createMeal: mocks.createMeal,
    forkMealVersion: mocks.forkMealVersion,
  },
}));

vi.mock("../../files/files-api.js", () => ({
  getInlineFileUrl: vi.fn().mockResolvedValue("blob:cover"),
  listDrives: vi.fn(),
  uploadFile: vi.fn(),
}));

vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "owner" } }),
}));

vi.mock("../../food/use-ingredient-search.js", () => ({
  useIngredientSearch: mocks.useIngredientSearch,
}));

const OIL_ID = "7f1c2d3e-0000-4000-8000-000000000002";

const CHILI_ID = "7f1c2d3e-0000-4000-8000-000000000004";

const chiliResult = {
  id: CHILI_ID,
  archivedAt: null,
  currentVersion: { title: "Bean chili", servings: 6 },
};

const COVER_ID = "7f1c2d3e-0000-4000-8000-000000000003";

const meal = (owned: boolean, coverFileId?: string) => ({
  values: {
    title: "Dressing",
    description: "",
    servings: 2,
    coverFileId,
    ingredients: [
      {
        ingredientId: OIL_ID,
        displayQuantity: 29.57,
        displayUnitCode: "ml",
        optional: false,
        storedQuantity: 29.5735,
      },
    ],
    parts: [],
    steps: [{ instruction: "Pour" }, { instruction: "Whisk" }],
  },
  names: new Map([[OIL_ID, "Olive oil"]]),
  baseVersion: 1,
  owned,
});

const matchQueries = (matching: readonly string[]) => {
  window.matchMedia = ((query: string) => ({
    matches: matching.includes(query),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
};

const QUINOA_ID = "7f1c2d3e-0000-4000-8000-000000000009";

const createdQuinoa = { id: QUINOA_ID, name: "Quinoa", unit: "piece" } as unknown as FoodIngredient;

const NewIngredientProbe = () => {
  const navigate = useNavigate();
  const { ingredientName } = readNewIngredientRouteState(useLocation().state);
  return (
    <>
      <Text variant="body" value={ingredientName} />
      <Button variant="secondary" onClick={() => navigate(-1)}>
        <Text variant="label" value="Back probe" />
      </Button>
      <Button
        variant="primary"
        onClick={() => {
          createdIngredientHandoff.ingredient = createdQuinoa;
          navigate(-1);
        }}
      >
        <Text variant="label" value="Save probe" />
      </Button>
    </>
  );
};

const renderEditor = (initialPath = "/meals/abc/edit") =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/meals/new" element={<MealEditorPage />} />
        <Route path="/meals/:mealId/edit" element={<MealEditorPage />} />
        <Route path="/meals/:mealId" element={<p>Meal details</p>} />
        <Route path="/meals/ingredients/new" element={<NewIngredientProbe />} />
      </Routes>
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("textbox", { name: "Title" });

const PlannerProbe = () => {
  const location = useLocation();
  return (
    <p data-testid="planner-probe" data-search={location.search}>
      {JSON.stringify(location.state)}
    </p>
  );
};

const renderNewMeal = (state?: unknown) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/meals/new", state }]}>
      <Routes>
        <Route path="/meals/new" element={<MealEditorPage />} />
        <Route path="/meals/planner" element={<PlannerProbe />} />
        <Route path="/meals/:mealId" element={<p>Meal details</p>} />
        <Route path="/meals/ingredients/new" element={<NewIngredientProbe />} />
      </Routes>
    </MemoryRouter>,
  );

const newMealPick = {
  date: "2026-03-03",
  foodType: "lunch",
  target: "family",
};

const createdMeal = {
  id: "7f1c2d3e-0000-4000-8000-000000000009",
  currentVersion: { title: "Planner porridge", servings: 2 },
};

const searchIngredients = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox", { name: "Search ingredients" }), {
    target: { value },
  });

describe("MealEditorPage", () => {
  beforeEach(() => {
    matchQueries([]);
    mocks.loadMealForEditing.mockResolvedValue(meal(true));
    mocks.publishMealVersion.mockResolvedValue({});
    mocks.useIngredientSearch.mockReturnValue({ ingredients: [], status: "ready" });
  });

  afterEach(() => {
    cleanup();
    createdIngredientHandoff.ingredient = undefined;
    vi.clearAllMocks();
  });

  it("offers to create the searched ingredient after a search that found nothing", async () => {
    renderEditor();
    await loaded();

    searchIngredients("Quinoa");

    expect(screen.getByTestId("missing-ingredient-create")).toHaveTextContent(
      "Can't find it? Create a new ingredient",
    );
    expect(screen.getByText("No ingredients match your search")).toBeInTheDocument();
  });

  it("does not offer to create an ingredient while the search is loading or has failed", async () => {
    mocks.useIngredientSearch.mockReturnValue({ ingredients: [], status: "loading" });
    renderEditor();
    await loaded();

    searchIngredients("Quinoa");
    expect(screen.queryByTestId("missing-ingredient-create")).not.toBeInTheDocument();

    mocks.useIngredientSearch.mockReturnValue({ ingredients: [], status: "failed" });
    searchIngredients("Quinoa bowl");
    expect(screen.queryByTestId("missing-ingredient-create")).not.toBeInTheDocument();
  });

  it("does not offer to create an ingredient for a blank search", async () => {
    renderEditor();
    await loaded();

    searchIngredients("   ");

    expect(screen.queryByTestId("missing-ingredient-create")).not.toBeInTheDocument();
  });

  it("opens the new ingredient form with the trimmed searched name", async () => {
    renderEditor();
    await loaded();

    searchIngredients("  Quinoa  ");
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));

    expect(await screen.findByText("Quinoa")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save probe" })).toBeInTheDocument();
  });

  it("keeps the unsaved edit meal and adds the created ingredient when the form saves", async () => {
    renderEditor();
    fireEvent.change(await loaded(), { target: { value: "Quinoa bowl" } });
    searchIngredients("Quinoa");
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));

    fireEvent.click(await screen.findByRole("button", { name: "Save probe" }));

    expect(await loaded()).toHaveValue("Quinoa bowl");
    expect(screen.getByRole("button", { name: "Remove Quinoa" })).toBeInTheDocument();
    expect(mocks.loadMealForEditing).toHaveBeenCalledTimes(1);
    expect(mocks.publishMealVersion).not.toHaveBeenCalled();
  });

  it("keeps the unsaved meal when the form is left without saving", async () => {
    renderEditor();
    fireEvent.change(await loaded(), { target: { value: "Quinoa bowl" } });
    searchIngredients("Quinoa");
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));

    fireEvent.click(await screen.findByRole("button", { name: "Back probe" }));

    expect(await loaded()).toHaveValue("Quinoa bowl");
    expect(screen.queryByRole("button", { name: "Remove Quinoa" })).not.toBeInTheDocument();
    expect(mocks.loadMealForEditing).toHaveBeenCalledTimes(1);
  });

  it("keeps the unsaved new meal and adds the created ingredient when the form saves", async () => {
    renderEditor("/meals/new");
    fireEvent.change(await loaded(), { target: { value: "Quinoa bowl" } });
    searchIngredients("Quinoa");
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));

    fireEvent.click(await screen.findByRole("button", { name: "Save probe" }));

    expect(await loaded()).toHaveValue("Quinoa bowl");
    expect(screen.getByRole("button", { name: "Remove Quinoa" })).toBeInTheDocument();
    expect(mocks.loadMealForEditing).not.toHaveBeenCalled();
  });

  it("reveals the lead time and label when a step needs early prep", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getAllByRole("switch", { name: "Needs early prep" })[0]!);

    expect(screen.getByLabelText("Lead time (hours)")).toHaveValue(1);
    expect(screen.getByLabelText("Prep label")).toBeInTheDocument();
  });

  it("removes a step, moves focus to Add step and saves the rest", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Remove step 1" }));

    expect(screen.getByRole("textbox", { name: "Step 1" })).toHaveValue("Whisk");
    expect(screen.getByRole("button", { name: "Add step" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));
    await screen.findByText("Meal details");
    expect(mocks.publishMealVersion).toHaveBeenCalledWith(
      "abc",
      expect.objectContaining({ steps: [{ instruction: "Whisk" }], basedOnVersion: 1 }),
    );
  });

  it("removes an ingredient and moves focus to the search field", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Remove Olive oil" }));

    expect(
      screen.queryByRole("spinbutton", { name: "Quantity of Olive oil" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search ingredients" })).toHaveFocus();
  });

  it("converts the chosen unit to the stored one when saving", async () => {
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("combobox", { name: "Unit for Olive oil" }), {
      target: { value: "tbsp" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity of Olive oil" }), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({
      ingredients: [{ ingredientId: OIL_ID, quantity: 29.5735 }],
    });
  });

  it("keeps the stored quantity when only the title is edited", async () => {
    renderEditor();

    fireEvent.change(await loaded(), { target: { value: "Vinaigrette" } });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({
      title: "Vinaigrette",
      ingredients: [{ ingredientId: OIL_ID, quantity: 29.5735 }],
    });
  });

  it("keeps the cover from the Details card when saving", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(true, COVER_ID));
    renderEditor();
    await loaded();

    expect(screen.getByTestId("meal-fields-card")).toContainElement(
      screen.getByTestId("meal-cover-field"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({ coverFileId: COVER_ID });
  });

  it("sends no cover after it is removed", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(true, COVER_ID));
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByTestId("meal-cover-remove"));
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).not.toHaveProperty("coverFileId");
  });

  it("says the meal could not be saved when a quantity is empty", async () => {
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity of Olive oil" }), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The meal could not be saved. Try again.",
    );
    expect(mocks.publishMealVersion).not.toHaveBeenCalled();
  });

  it("offers only a branch to someone who does not own the meal", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(false));
    renderEditor();

    expect(await loaded()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Branch" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save meal" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Remove/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("returns to the meal without saving on Cancel", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Meal details")).toBeInTheDocument();
    expect(mocks.publishMealVersion).not.toHaveBeenCalled();
  });

  it("moves the primary action to a bottom bar on a phone and drops Cancel", async () => {
    matchQueries([PHONE_CHROME_MEDIA_QUERY]);
    renderEditor();
    await loaded();

    expect(screen.getByTestId("phone-action-bar")).toContainElement(
      screen.getByRole("button", { name: "Save meal" }),
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back" })).toBeInTheDocument();
  });

  it("offers a retry when the meal cannot be loaded", async () => {
    mocks.loadMealForEditing.mockRejectedValueOnce(new Error("offline"));
    renderEditor();

    expect(await screen.findByRole("alert")).toHaveTextContent("The meal could not be loaded.");
    expect(screen.getByRole("button", { name: "Save meal" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await loaded()).toHaveValue("Dressing");
  });

  it("adds a meal as a part and saves it with its current servings", async () => {
    mocks.searchFoodMeals.mockResolvedValue({ meals: [chiliResult], nextCursor: null });
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search meals to include" }), {
      target: { value: "chi" },
    });
    fireEvent.click(await screen.findByTestId(`meal-editor-add-part-${CHILI_ID}`));

    expect(
      screen.getByRole("spinbutton", { name: "Servings of Bean chili in one batch" }),
    ).toHaveValue(6);
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({
      parts: [{ mealId: CHILI_ID, servings: 6 }],
    });
  });

  it("removes an included meal", async () => {
    mocks.loadMealForEditing.mockResolvedValue({
      ...meal(true),
      values: {
        ...meal(true).values,
        parts: [{ mealId: CHILI_ID, title: "Bean chili", servings: 2, archived: false }],
      },
    });
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Remove Bean chili" }));

    expect(screen.queryByTestId("meal-editor-part-0")).not.toBeInTheDocument();
    expect(screen.getByText("No meals included yet. Search to add one.")).toBeInTheDocument();
  });

  it("leaves out the meal being edited and says when nothing matches", async () => {
    mocks.searchFoodMeals.mockResolvedValue({
      meals: [{ ...chiliResult, id: "abc" }],
      nextCursor: null,
    });
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search meals to include" }), {
      target: { value: "dressing" },
    });

    expect(await screen.findByText("No meals match your search")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Dressing" })).not.toBeInTheDocument();
  });

  it("offers a retry when the part search fails", async () => {
    mocks.searchFoodMeals.mockRejectedValueOnce(new Error("offline"));
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search meals to include" }), {
      target: { value: "chi" },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("The meals could not be loaded.");
    mocks.searchFoodMeals.mockResolvedValueOnce({ meals: [chiliResult], nextCursor: null });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByTestId(`meal-editor-add-part-${CHILI_ID}`)).toBeInTheDocument();
  });

  it("explains a save refused because a part would include the meal itself", async () => {
    mocks.publishMealVersion.mockRejectedValueOnce(
      new ApiError(409, "MEAL_PART_CYCLE", "Meal parts form a loop."),
    );
    mocks.loadMealForEditing.mockResolvedValue({
      ...meal(true),
      values: {
        ...meal(true).values,
        parts: [{ mealId: CHILI_ID, title: "Bean chili", servings: 2, archived: false }],
      },
    });
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A meal you added already includes this meal.",
    );
  });

  describe("creating a meal from the planner", () => {
    beforeEach(() => {
      matchQueries([]);
      mocks.createMeal.mockResolvedValue(createdMeal);
    });

    it("pre-fills the title from the search", async () => {
      renderNewMeal({ title: "Planner porridge", pick: newMealPick });

      expect(await screen.findByRole("textbox", { name: "Title" })).toHaveValue("Planner porridge");
    });

    it("returns to the planner on the same day with the new meal to add", async () => {
      renderNewMeal({ title: "Planner porridge", pick: newMealPick });
      fireEvent.click(await screen.findByRole("button", { name: "Save meal" }));

      const probe = await screen.findByTestId("planner-probe");
      expect(probe).toHaveAttribute("data-search", "?date=2026-03-03");
      expect(JSON.parse(probe.textContent ?? "null")).toEqual({
        pick: newMealPick,
        meal: { id: createdMeal.id, title: "Planner porridge", servings: 2 },
      });
    });

    it.each(["Save probe", "Back probe"])(
      "still returns to the planner after the new ingredient form is left with %s",
      async (leaveButton) => {
        renderNewMeal({ title: "Planner porridge", pick: newMealPick });
        fireEvent.change(await loaded(), { target: { value: "Quinoa porridge" } });
        searchIngredients("Quinoa");
        fireEvent.click(screen.getByTestId("missing-ingredient-create"));
        fireEvent.click(await screen.findByRole("button", { name: leaveButton }));

        expect(await loaded()).toHaveValue("Quinoa porridge");
        fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

        const probe = await screen.findByTestId("planner-probe");
        expect(probe).toHaveAttribute("data-search", "?date=2026-03-03");
        expect(JSON.parse(probe.textContent ?? "null")).toMatchObject({ pick: newMealPick });
      },
    );

    it("opens the new meal when there is no search state", async () => {
      renderNewMeal();

      expect(await screen.findByRole("textbox", { name: "Title" })).toHaveValue("");
      fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

      expect(await screen.findByText("Meal details")).toBeInTheDocument();
    });

    it("ignores search state that does not parse", async () => {
      renderNewMeal({ title: 5, pick: newMealPick });

      expect(await screen.findByRole("textbox", { name: "Title" })).toHaveValue("");
    });

    it("returns to the planner on the same day on Cancel", async () => {
      renderNewMeal({ title: "Planner porridge", pick: newMealPick });
      fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

      expect(await screen.findByTestId("planner-probe")).toHaveAttribute(
        "data-search",
        "?date=2026-03-03",
      );
      expect(mocks.createMeal).not.toHaveBeenCalled();
    });
  });
});
