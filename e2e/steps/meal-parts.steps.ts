// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { openAs } from "../support/food-web-helpers.js";
import {
  MEALS_PATH,
  bearer,
  createFoodIngredient,
  createMealThroughApi,
  mealIdByTitle,
  personOf,
  recordResponse,
  rememberMealId,
} from "../support/food-meal-helpers.js";

const { Given, When, Then } = createBdd(test);

const NEW_MEAL_PATH = "/meals/new";

const addPartInEditor = async (
  page: Page,
  world: ScenarioWorld,
  partTitle: string,
): Promise<void> => {
  const mealId = mealIdByTitle(world, partTitle);
  await page.getByLabel("Search meals to include", { exact: true }).fill(partTitle);
  await page.getByTestId(`meal-editor-add-part-${mealId}`).click();
};

const createMealWithContent = async (
  world: ScenarioWorld,
  title: string,
  ingredientName: string,
  step: string,
  partTitle?: string,
): Promise<void> => {
  const ingredientId = await createFoodIngredient(world, ingredientName);
  await createMealThroughApi(world, {
    title,
    ingredients: [{ ingredientId, quantity: 100 }],
    steps: [{ instruction: step }],
    parts: partTitle === undefined ? undefined : [{ mealId: mealIdByTitle(world, partTitle) }],
  });
};

Given(
  "the person has created the meal {string} with the ingredient {string} and the step {string}",
  async ({ world }, title: string, ingredient: string, step: string) => {
    await createMealWithContent(world, title, ingredient, step);
  },
);

Given(
  "the person has created the meal {string} that includes {string} with the ingredient {string} and the step {string}",
  async ({ world }, title: string, partTitle: string, ingredient: string, step: string) => {
    await createMealWithContent(world, title, ingredient, step, partTitle);
  },
);

Given(
  "the person has created the meal {string} that only includes {string}",
  async ({ world }, title: string, partTitle: string) => {
    await createMealThroughApi(world, {
      title,
      parts: [{ mealId: mealIdByTitle(world, partTitle) }],
    });
  },
);

When(
  "the person tries to create the meal {string} that only includes {string}",
  async ({ world }, title: string, partTitle: string) => {
    await recordResponse(
      world,
      await world.api.post(MEALS_PATH, {
        headers: bearer(personOf(world, "food")),
        data: {
          title,
          servings: 2,
          ingredients: [],
          parts: [{ mealId: mealIdByTitle(world, partTitle) }],
        },
        failOnStatusCode: false,
      }),
    );
    const body = world.response?.body as { id?: string } | undefined;
    if (body?.id !== undefined) {
      rememberMealId(world, title, body.id);
    }
  },
);

When(
  "the person adds the meal {string} to a new meal titled {string} in the editor",
  async ({ page, world }, partTitle: string, title: string) => {
    await openAs(page, world, "food", NEW_MEAL_PATH);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await addPartInEditor(page, world, partTitle);
  },
);

When(
  "the person creates a meal in the editor titled {string} that includes the meal {string}",
  async ({ page, world }, title: string, partTitle: string) => {
    await openAs(page, world, "food", NEW_MEAL_PATH);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await addPartInEditor(page, world, partTitle);
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await page.waitForURL(/\/meals\/(?!new$)[^/]+$/);
    const id = new URL(page.url()).pathname.split("/").pop() ?? "";
    world.foodMeal = { id, versionNumber: 1 };
  },
);

When(
  "the person edits the meal {string} in the editor and includes the meal {string} and saves it",
  async ({ page, world }, title: string, partTitle: string) => {
    const mealId = mealIdByTitle(world, title);
    await openAs(page, world, "food", `/meals/${mealId}/edit`);
    await addPartInEditor(page, world, partTitle);
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
  },
);

Then(
  "the meal details of {string} show the group {string}",
  async ({ page }, title: string, group: string) => {
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: group, exact: true }).first()).toBeVisible();
  },
);

Then(
  "the group {string} lists the ingredient {string} and the step {string}",
  async ({ page }, group: string, ingredient: string, step: string) => {
    const sections = page.getByRole("region", { name: group, exact: true });
    await expect(sections.getByText(ingredient, { exact: true }).first()).toBeVisible();
    await expect(sections.getByText(step, { exact: true }).first()).toBeVisible();
  },
);

Then(
  "the group title {string} opens the meal {string}",
  async ({ page, world }, group: string, title: string) => {
    const mealId = mealIdByTitle(world, title);
    await page.getByRole("link", { name: group, exact: true }).first().click();
    await expect(page).toHaveURL(new RegExp(`/meals/${mealId}$`));
  },
);

Then("the editor lists the included meal {string}", async ({ page }, partTitle: string) => {
  await expect(
    page.locator("li[data-testid^='meal-editor-part-']").filter({ hasText: partTitle }),
  ).toBeVisible();
});

Then("the editor says {string}", async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});
