// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventsState, familyIdNamed } from "../support/factories/calendar-events.js";
import { createFamilyOfOwn } from "../support/factories/family-of-own.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { openListsAs as openListsInOwnBrowser } from "../support/list-browsers/open-lists-as.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { listCardTitled, openDesktopPath, startNewList } from "../support/list-screens.js";
import { submitNewList } from "../support/list-ui/submit-new-list.js";
import { signInThroughUi, type WebAccount } from "../support/web-session.js";
import { waitUntilFamilyListReadable } from "../support/wait-until-family-list-readable.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const TYPE_LABELS: Record<string, string> = { general: "General", shopping: "Shopping" };

const PHONE_VIEWPORT = { width: 375, height: 812 };

const annaAccountOf = async (world: ScenarioWorld): Promise<WebAccount> => {
  const anna = world.people?.anna;
  if (anna === undefined) {
    throw new Error("Anna is not signed in in this scenario.");
  }
  await createFamilyOfOwn(world, "Anna");
  return { email: anna.email, password: anna.password, displayName: "Anna" };
};

const openListsAs = async (page: Page, account: WebAccount): Promise<void> => {
  await signInThroughUi(page, account);
  await openDesktopPath(page, "/lists/all");
  await expect(page.getByTestId("lists-list-pane")).toBeVisible();
};

When(
  /^Anna creates a (general|shopping) list "([^"]*)"$/,
  async ({ page, world }, listType: string, title: string) => {
    await openListsAs(page, await annaAccountOf(world));
    await startNewList(page);
    await page.getByTestId("new-list-title").fill(title);
    await page
      .getByTestId("new-list-type")
      .getByText(TYPE_LABELS[listType] ?? listType, { exact: true })
      .click();
    await page.getByTestId("new-list-submit").click();
    await expect(page.getByTestId("create-list-dialog")).toHaveCount(0);
  },
);

When("Ben opens his lists", async ({ page, world }) => {
  const ben = eventsState(world).accounts?.Ben;
  if (ben === undefined) {
    throw new Error("Ben has no account in this scenario.");
  }
  await openListsAs(page, ben);
});

Then(/^Anna sees the list "([^"]*)" in her lists$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  if ((await page.getByTestId("lists-list-pane").count()) === 0) {
    await openDesktopPath(page, "/lists/all");
  }
  await expect(listCardTitled(page, title)).toBeVisible();
});

Then(
  /^the list "([^"]*)" is of type (general|shopping)$/,
  async ({ page }, title: string, listType: string) => {
    await expect(listCardTitled(page, title).getByTestId("list-card-type")).toHaveText(
      TYPE_LABELS[listType] ?? listType,
    );
  },
);

Then(/^Ben sees no list "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("lists-list-skeleton")).toHaveCount(0);
  await expect(listCardTitled(page, title)).toHaveCount(0);
});

When(
  /^Anna creates the family shopping list "([^"]*)" for "([^"]*)" on a phone$/,
  async ({ page, world }, title: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    await ensureSignedIn(page, world);
    await page.setViewportSize(PHONE_VIEWPORT);
    await page.goto(`${webBaseUrl()}/lists`);
    const id = await submitNewList(page, title, "shopping", familyId);
    await waitUntilFamilyListReadable(world, id, familyId, family);
    world.lists ??= { lists: {} };
    world.lists.lists[title] = { id, title, ownerName: "Anna", familyId, familyName: family };
  },
);

Then(
  /^Ben opens the list "([^"]*)" in his own browser$/,
  async ({ browser, world }, title: string) => {
    const page = await openListsInOwnBrowser(browser, world, "Ben");
    await openListDetail(page, world, title);
    await expect(page.getByTestId("list-detail-header")).toContainText(title);
  },
);
