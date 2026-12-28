// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator } from "@playwright/test";

const CARD_TITLE_TEST_ID = "notification-card-title";
const ONE_MINUTE_MS = 60 * 1000;
const MINUTES_AROUND_NOW = [-1, 0, 1] as const;

const clockOf = (moment: Date): string =>
  `${String(moment.getUTCHours()).padStart(2, "0")}:${String(moment.getUTCMinutes()).padStart(2, "0")}`;

const clocksAroundNow = (): string[] =>
  MINUTES_AROUND_NOW.map((minutes) => clockOf(new Date(Date.now() + minutes * ONE_MINUTE_MS)));

export const notificationTitleAt = (surface: Locator, title: string): Locator =>
  surface.getByText(title, { exact: true });

export const titleIsAtStart = async (surface: Locator, name: string): Promise<boolean> => {
  const titles = await surface.getByTestId(CARD_TITLE_TEST_ID).allTextContents();
  return clocksAroundNow().some((clock) => titles.includes(`${name} at ${clock}`));
};
