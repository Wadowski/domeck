// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { personOf } from "../support/food-meal-helpers.js";
import { signIn } from "../support/food-web-helpers.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 390, height: 844 };
const NUTRITION_TOTALS_URL = /\/api\/food\/nutrition\?/;

const notedSwitches = new WeakMap<Page, Record<string, number>>();

const viewSwitchBox = async (page: Page): Promise<Record<string, number>> => {
  const viewSwitch = page.getByTestId("segmented-option-plan").locator("..");
  await expect(viewSwitch).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const box = await viewSwitch.boundingBox();
  if (box === null) {
    throw new Error("The view switch has no place on the screen.");
  }
  return {
    x: Math.round(box.x),
    y: Math.round(box.y),
    width: Math.round(box.width),
    height: Math.round(box.height),
  };
};

Given("the nutrition totals are slow to load", async ({ page }) => {
  await page.route(NUTRITION_TOTALS_URL, () => undefined);
});

When(
  "the person opens the meal planner showing the week of {string} on a phone",
  async ({ page, world }, date: string) => {
    await signIn(page, personOf(world, "food"));
    await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
    await page.setViewportSize(PHONE_VIEWPORT);
    await page.goto(`${webBaseUrl()}/meals/planner?date=${date}`);
  },
);

When("the person notes where the view switch is", async ({ page }) => {
  notedSwitches.set(page, await viewSwitchBox(page));
});

Then("the nutrition totals are shown", async ({ page }) => {
  await expect(page.getByTestId("nutrition-energy-total")).toBeVisible();
});

Then("the nutrition screen shows that it is loading", async ({ page }) => {
  await expect(page.getByTestId("nutrition-loading")).toBeVisible();
});

Then("the view switch has not moved", async ({ page }) => {
  expect(await viewSwitchBox(page)).toEqual(notedSwitches.get(page));
});
