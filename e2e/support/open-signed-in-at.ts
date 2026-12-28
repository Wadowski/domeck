// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import type { SignedInPerson } from "./factories/notifications.js";
import { signIn } from "./food-web-helpers.js";
import { webBaseUrl } from "./stack.js";

export const openSignedInAt = async (
  page: Page,
  person: SignedInPerson,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signIn(page, person);
  await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
};
