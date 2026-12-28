// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { ensureOats } from "../support/ensure-oats.js";
import { openAs } from "../support/food-web-helpers.js";
import { PHONE_VIEWPORT } from "../support/page-column.js";

const { When, Then } = createBdd(test);

const NEW_MEAL_PATH = "/meals/new";
const MISSING_OFFER_TEST_ID = "missing-ingredient-create";
const INGREDIENT_FORM_TEST_ID = "ingredient-form";
const INGREDIENT_NAME_TEST_ID = "ingredient-name-input";
const INGREDIENT_BACK_TEST_ID = "ingredient-back";
const INGREDIENT_CANCEL_TEST_ID = "ingredient-cancel";
const MEAL_SEARCH_LABEL = "Search ingredients";
const LIST_SEARCH_TEST_ID = "ingredient-search";
const OFFER_TEXT = "Can't find it? Create a new ingredient";

const missingByPage = new WeakMap<Page, string>();

const rememberMissing = (page: Page, base: string): string => {
  const name = `${base} ${Date.now().toString(36)}`;
  missingByPage.set(page, name);
  return name;
};

const missingFor = (page: Page): string => {
  const name = missingByPage.get(page);
  expect(name, "no missing ingredient was searched for").toBeDefined();
  return name!;
};

When(
  "the person searches the meal ingredients for a missing {string}",
  async ({ page }, base: string) => {
    const name = rememberMissing(page, base);
    await page.getByLabel(MEAL_SEARCH_LABEL, { exact: true }).fill(name);
  },
);

When(
  "the person searches the ingredient list for a missing {string}",
  async ({ page }, base: string) => {
    const name = rememberMissing(page, base);
    await page.getByTestId(LIST_SEARCH_TEST_ID).fill(name);
  },
);

Then("the person is offered to create the missing ingredient", async ({ page }) => {
  const offer = page.getByTestId(MISSING_OFFER_TEST_ID);
  await expect(offer).toBeVisible();
  await expect(offer).toHaveText(OFFER_TEXT);
});

When("the person follows the offer to create the ingredient", async ({ page }) => {
  await page.getByTestId(MISSING_OFFER_TEST_ID).click();
  await expect(page.getByTestId(INGREDIENT_FORM_TEST_ID)).toBeVisible();
});

Then("the ingredient name is the searched text", async ({ page }) => {
  await expect(page.getByTestId(INGREDIENT_NAME_TEST_ID)).toHaveValue(missingFor(page));
});

When("the person titles the unsaved meal {string}", async ({ page }, title: string) => {
  await page.getByLabel("Title", { exact: true }).fill(title);
});

Then("the unsaved meal is still titled {string}", async ({ page }, title: string) => {
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
});

Then("the unsaved meal lists the missing ingredient", async ({ page }) => {
  await expect(page.getByLabel(`Quantity of ${missingFor(page)}`, { exact: true })).toBeVisible();
});

Then("the unsaved meal does not list the missing ingredient", async ({ page }) => {
  await expect(page.getByLabel(`Quantity of ${missingFor(page)}`, { exact: true })).toHaveCount(0);
});

When("the person opens the meal editor for a new meal on a phone", async ({ page, world }) => {
  await ensureOats(world);
  await openAs(page, world, "food", NEW_MEAL_PATH);
  await page.setViewportSize(PHONE_VIEWPORT);
});

When("the person leaves the ingredient form without saving", async ({ page }) => {
  await page.getByTestId(INGREDIENT_BACK_TEST_ID).click();
  await expect(page.getByTestId(INGREDIENT_FORM_TEST_ID)).toHaveCount(0);
});

When("the person cancels the ingredient form", async ({ page }) => {
  await page.getByTestId(INGREDIENT_CANCEL_TEST_ID).click();
  await expect(page.getByTestId(INGREDIENT_FORM_TEST_ID)).toHaveCount(0);
});

Then("the person is back on the ingredient list", async ({ page }) => {
  await expect(page).toHaveURL(/\/meals\/ingredients$/);
});
