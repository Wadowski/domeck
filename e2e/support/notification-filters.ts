// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator } from "@playwright/test";
import { expect } from "./fixtures.js";

const FILTER_LIST_PATTERN = /^("[^"]+"(?:(?:, | and )"[^"]+")*)$/;
const CHIP_LABELS = ["All", "Unread"];
const ALMOST_FULLY = 0.99;

const filterBarOf = (surface: Locator): Locator => surface.getByTestId("notifications-filter-bar");

const chipOf = (surface: Locator, label: string): Locator =>
  filterBarOf(surface).getByRole("button", { name: new RegExp(`^${label}`) });

const categorySelectOf = (surface: Locator): Locator =>
  filterBarOf(surface).getByTestId("notifications-filter-category");

const quotedNames = (text: string): string[] =>
  Array.from(text.matchAll(/"([^"]+)"/g), (match) => match[1] ?? "");

export const chooseFilter = async (surface: Locator, label: string): Promise<void> => {
  if (CHIP_LABELS.includes(label)) {
    await chipOf(surface, label).click();
    return;
  }
  await categorySelectOf(surface).selectOption({ label });
};

export const expectFiltersOffered = async (surface: Locator, list: string): Promise<void> => {
  expect(list).toMatch(FILTER_LIST_PATTERN);
  await expect(categorySelectOf(surface)).toBeInViewport({ ratio: ALMOST_FULLY });
  for (const label of quotedNames(list)) {
    if (CHIP_LABELS.includes(label)) {
      await expect(chipOf(surface, label)).toBeInViewport({ ratio: ALMOST_FULLY });
    } else {
      await expect(
        categorySelectOf(surface).getByRole("option", { name: label, exact: true }),
      ).toHaveCount(1);
    }
  }
};

export const chooseFirstCategoryByKeyboard = async (surface: Locator): Promise<void> => {
  await chipOf(surface, "Unread").focus();
  await chipOf(surface, "Unread").press("Tab");
  await expect(categorySelectOf(surface)).toBeFocused();
  await categorySelectOf(surface).press("ArrowDown");
};
