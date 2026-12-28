// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { webBaseUrl } from "./stack.js";

export const openPhonePath = async (page: Page, path: string): Promise<void> => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${webBaseUrl()}${path}`);
};
