// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";

const POPOVER_TEST_ID = "notifications-popover";

export const popoverOf = (page: Page): Locator => page.getByTestId(POPOVER_TEST_ID);

export const showPopover = async (page: Page): Promise<void> => {
  if (!(await popoverOf(page).isVisible())) {
    await page.getByTestId("header-bell").click();
  }
  await expect(popoverOf(page)).toBeVisible();
};
