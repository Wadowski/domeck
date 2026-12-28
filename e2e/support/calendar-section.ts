// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";

export const calendarSectionTitled = (page: Page, scope: Locator, title: string): Locator =>
  scope
    .getByTestId(/^calendar-section-/)
    .filter({ has: page.getByRole("button", { name: title, exact: true }) });
