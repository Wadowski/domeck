// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import {
  expectNoSidewaysScroll,
  expectSharedCenteredColumn,
  expectSharedColumnBesideMenu,
  LAPTOP_VIEWPORT,
  measureContentPage,
  PHONE_VIEWPORT,
} from "../support/page-column.js";
import { webBaseUrl } from "../support/stack.js";
import type { PageColumnMeasurement } from "../support/types.js";

const { When, Then } = createBdd(test);

const SETTINGS_PATHS = [
  "/settings",
  "/settings/profile",
  "/settings/password",
  "/settings/devices",
  "/settings/recovery-code",
  "/settings/families",
];
const FAMILY_PATHS = ["/", "/families/new"];
const CONTENT_PATHS = ["/apps", "/notifications"];
const CALENDAR_MANAGEMENT_PAGES = [
  { path: "/calendar/calendars", contentTestId: "calendar-choose-one" },
  { path: "/calendar/new", contentTestId: "calendar-form" },
];

const measurementsByPage = new WeakMap<Page, PageColumnMeasurement[]>();

const measurementsOf = (page: Page): PageColumnMeasurement[] => {
  const measurements = measurementsByPage.get(page);
  if (measurements === undefined) {
    throw new Error("No content page has been opened in this scenario.");
  }
  return measurements;
};

const openPagesOnLaptop = async (page: Page, paths: readonly string[], readyTestId?: string) => {
  await page.setViewportSize(LAPTOP_VIEWPORT);
  const measurements: PageColumnMeasurement[] = [];
  for (const path of paths) {
    measurements.push(await measureContentPage(page, path, readyTestId));
  }
  measurementsByPage.set(page, measurements);
};

const openPagesOnPhone = async (page: Page, paths: readonly string[]) => {
  await page.setViewportSize(PHONE_VIEWPORT);
  const measurements: PageColumnMeasurement[] = [];
  for (const path of paths) {
    measurements.push(await measureContentPage(page, path));
  }
  measurementsByPage.set(page, measurements);
};

When("I open each settings page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, SETTINGS_PATHS, "settings-nav");
});

When("I open each family page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, FAMILY_PATHS);
});

When("I open each content page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, [...CONTENT_PATHS]);
});

When("I open each settings page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, SETTINGS_PATHS);
});

When("I open each family page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, FAMILY_PATHS);
});

When("I open each content page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, [
    ...CONTENT_PATHS,
    ...CALENDAR_MANAGEMENT_PAGES.map((entry) => entry.path),
  ]);
});

const listBesidePage = new WeakMap<Page, { path: string; beside: boolean }[]>();

When("I open each calendar management page on a laptop", async ({ page }) => {
  await page.setViewportSize(LAPTOP_VIEWPORT);
  const results: { path: string; beside: boolean }[] = [];
  for (const { path, contentTestId } of CALENDAR_MANAGEMENT_PAGES) {
    await page.goto(`${webBaseUrl()}${path}`);
    const list = page.getByTestId("calendars-panel");
    const content = page.getByTestId(contentTestId);
    await expect(list, `${path} shows the calendar list`).toBeVisible();
    await expect(content, `${path} shows its page`).toBeVisible();
    const listBox = await list.boundingBox();
    const contentBox = await content.boundingBox();
    results.push({
      path,
      beside: listBox !== null && contentBox !== null && listBox.x + listBox.width <= contentBox.x,
    });
  }
  listBesidePage.set(page, results);
});

Then("every opened page shows the calendar list beside it", async ({ page }) => {
  const results = listBesidePage.get(page) ?? [];
  expect(results).toHaveLength(CALENDAR_MANAGEMENT_PAGES.length);
  for (const result of results) {
    expect(result.beside, `${result.path} has the calendar list beside it`).toBe(true);
  }
});

Then("every opened page shows one centered column of the shared width", async ({ page }) => {
  expectSharedCenteredColumn(measurementsOf(page));
});

Then("no opened page scrolls sideways", async ({ page }) => {
  expectNoSidewaysScroll(measurementsOf(page));
});

Then("every opened page keeps one column of the shared width beside the menu", async ({ page }) => {
  expectSharedColumnBesideMenu(measurementsOf(page));
});
