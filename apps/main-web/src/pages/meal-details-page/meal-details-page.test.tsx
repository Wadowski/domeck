// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PHONE_CHROME_MEDIA_QUERY, WIDE_MEAL_DETAILS_MEDIA_QUERY } from "../../constants.js";
import { MealDetailsPage } from "./meal-details-page.js";

const mocks = vi.hoisted(() => ({ loadMealDetailsPage: vi.fn() }));

vi.mock("../../meals/load-meal-details-page.js", () => ({
  loadMealDetailsPage: mocks.loadMealDetailsPage,
}));

vi.mock("./components/meal-links-section/meal-links-section.js", () => ({
  MealLinksSection: () => null,
}));

const page = {
  details: {
    title: "Porridge",
    description: "Warm oats.",
    servings: 4,
    ingredients: [
      { ingredientId: "oats", name: "Oats", displayQuantity: 80, displayUnitLabel: "g" },
    ],
    steps: [{ instruction: "Cook the oats", prep: { leadTimeHours: 2, prepLabel: "Soak" } }],
  },
  versions: [{ id: "v1", number: 1, publishedAtLabel: "Dec 18, 2026", isCurrent: true }],
  nutrition: {
    macros: [{ code: "energy", name: "Energy", amountLabel: "760", energy: true, partial: false }],
    micros: [{ code: "iron", name: "Iron", amountLabel: "2 mg", energy: false, partial: true }],
    allergens: ["Gluten"],
    dietTypes: [],
  },
};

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

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/meals/abc"]}>
      <Routes>
        <Route path="/meals/:mealId" element={<MealDetailsPage />} />
      </Routes>
    </MemoryRouter>,
  );

const cardOrder = async () => {
  await screen.findByRole("heading", { level: 1, name: "Porridge" });
  return screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent)
    .filter((text) => text !== "Allergens");
};

describe("MealDetailsPage", () => {
  beforeEach(() => {
    matchQueries([]);
    mocks.loadMealDetailsPage.mockResolvedValue(page);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the description, servings and readable names", async () => {
    renderPage();

    await screen.findByRole("heading", { level: 1, name: "Porridge" });
    expect(screen.getByText("4 servings")).toBeInTheDocument();
    expect(screen.getByText("80 g")).toBeInTheDocument();
    expect(screen.getByText("kcal")).toBeInTheDocument();
    expect(screen.getByText("Gluten")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Diet types" })).not.toBeInTheDocument();
  });

  it("reads ingredients, steps, versions then nutrition between phone and wide", async () => {
    renderPage();

    expect(await cardOrder()).toEqual([
      "Ingredients",
      "Steps",
      "Version history",
      "Nutrition per serving",
    ]);
    expect(screen.queryByTestId("phone-action-bar")).not.toBeInTheDocument();
  });

  it("stacks versions under steps in a column of their own on a wide screen", async () => {
    matchQueries([WIDE_MEAL_DETAILS_MEDIA_QUERY]);
    renderPage();
    await screen.findByRole("heading", { level: 1, name: "Porridge" });

    const ingredients = screen.getByTestId("meal-ingredients-card");
    const column = screen.getByTestId("meal-steps-card").parentElement!;

    expect(column).toContainElement(screen.getByRole("heading", { name: "Version history" }));
    expect(column).not.toContainElement(ingredients);
    expect(column).not.toContainElement(screen.getByTestId("meal-nutrition-card"));
    expect(column.parentElement).toBe(ingredients.parentElement);
    expect(column.parentElement).toHaveStyle({ display: "grid" });
  });

  it("reads nutrition first on a phone and moves the actions to a bottom bar", async () => {
    matchQueries([PHONE_CHROME_MEDIA_QUERY]);
    renderPage();

    expect(await cardOrder()).toEqual([
      "Nutrition per serving",
      "Ingredients",
      "Steps",
      "Version history",
    ]);
    expect(screen.getByTestId("phone-action-bar")).toContainElement(
      screen.getByTestId("meal-details-edit"),
    );
  });

  it("offers a retry when the meal cannot be loaded", async () => {
    mocks.loadMealDetailsPage.mockRejectedValueOnce(new Error("offline"));
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("The meal could not be loaded.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Porridge" })).toBeInTheDocument();
  });
});

const groupedPage = {
  ...page,
  details: {
    ...page.details,
    groups: [
      {
        mealId: "sauce",
        title: "Tomato sauce",
        own: false,
        part: { servings: 3, mealServings: 6, archived: false },
        ingredients: [
          { ingredientId: "tomato", name: "Tomatoes", displayQuantity: 200, displayUnitLabel: "g" },
        ],
        steps: [{ instruction: "Simmer the sauce" }, { instruction: "Cool the sauce" }],
      },
      {
        mealId: "old-rice",
        title: "Cilantro lime rice",
        own: false,
        part: { servings: 4, mealServings: 4, archived: true },
        ingredients: [],
        steps: [{ instruction: "Cook the rice" }],
      },
      {
        mealId: "abc",
        title: "Porridge",
        own: true,
        ingredients: [
          { ingredientId: "oats", name: "Oats", displayQuantity: 80, displayUnitLabel: "g" },
        ],
        steps: [{ instruction: "Cook the oats" }],
      },
    ],
  },
};

describe("MealDetailsPage with included meals", () => {
  beforeEach(() => {
    matchQueries([]);
    mocks.loadMealDetailsPage.mockResolvedValue(groupedPage);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("links each included meal heading to that meal and names the own group", async () => {
    renderPage();

    await screen.findByRole("heading", { level: 1, name: "Porridge" });
    const link = screen.getAllByRole("link", { name: "Tomato sauce" })[0];
    expect(link).toHaveAttribute("href", "/meals/sauce");
    expect(screen.getAllByRole("heading", { level: 3, name: "Added in this meal" })).toHaveLength(
      2,
    );
  });

  it("groups ingredients and steps by meal and shows the part servings and archived state", async () => {
    renderPage();

    await screen.findByRole("heading", { level: 1, name: "Porridge" });
    const ingredients = screen.getByTestId("meal-ingredients-card");
    expect(within(ingredients).getByRole("region", { name: "Tomato sauce" })).toHaveTextContent(
      "Tomatoes",
    );
    expect(within(ingredients).getByText("3 of 6 servings")).toBeInTheDocument();
    expect(within(ingredients).queryByText("Cilantro lime rice")).toBeNull();
    expect(screen.getByText("Archived")).toBeInTheDocument();
  });

  it("numbers steps across groups in group order", async () => {
    renderPage();

    await screen.findByRole("heading", { level: 1, name: "Porridge" });
    const steps = screen.getByTestId("meal-steps-card");
    const numberedSteps = within(steps).getAllByRole("listitem");
    expect(
      numberedSteps.map((item) => item.querySelector('span[aria-hidden="true"]')?.textContent),
    ).toEqual(["1", "2", "3", "4"]);
  });

  it("keeps the plain lists for a meal without parts", async () => {
    mocks.loadMealDetailsPage.mockResolvedValueOnce(page);
    renderPage();

    await screen.findByRole("heading", { level: 1, name: "Porridge" });
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });
});
