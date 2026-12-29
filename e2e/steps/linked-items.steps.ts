// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { createLibraryMeal } from "../support/factories/library-meals.js";
import { test } from "../support/fixtures.js";
import { linkSettled, titlesVisibleIn } from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const settle = { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS };

Given(
  /^(\w+) has added the meal "([^"]*)" to the meal library$/,
  async ({ world }, who: string, title: string) => {
    await createLibraryMeal(world, who, title);
  },
);

When(
  /^(\w+) connects "([^"]*)" with "([^"]*)"$/,
  async ({ world }, who: string, sourceTitle: string, targetTitle: string) => {
    await linkSettled(world, who, sourceTitle, targetTitle);
  },
);

Then(
  /^(\w+) finds "([^"]*)" among the linked items of "([^"]*)"$/,
  async ({ world }, who: string, linkTitle: string, entityTitle: string) => {
    await eventually(async () => {
      expect(await titlesVisibleIn(world, who, entityTitle)).toContain(linkTitle);
    }, settle);
  },
);
