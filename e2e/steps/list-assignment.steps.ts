// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { updateListItemAs } from "../support/factories/lists.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { logListAssigneeDiagnostics } from "../support/list-assignee-diagnostics.js";
import { listedItemOf } from "../support/list-items-of.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { assignTo } from "../support/list-ui/assign-to.js";
import { expectAssignedTo } from "../support/list-ui/expect-assigned-to.js";

const { Given, When, Then } = createBdd(test);

const ANNA = "Anna";

const assigneeNameOf = (target: string, actorName: string): string =>
  target === "herself" ? actorName : target;

Given(
  /^(Anna|Ben) has assigned the item "([^"]*)" to (Anna|Ben|herself)$/,
  async ({ world }, actorName: string, text: string, target: string) => {
    const actor = await sessionOf(world, actorName);
    const { list, item } = await listedItemOf(world, actor, text);
    const assignee = await sessionOf(world, assigneeNameOf(target, actorName));
    const response = await updateListItemAs(
      world.api,
      actor,
      item.id,
      { expectedVersion: item.version, assigneeUserId: assignee.userId },
      list.familyId,
    );
    expect(response.status, `${actorName} could not assign ${text}`).toBe(200);
  },
);

When(
  /^Ben assigns the item "([^"]*)" to (Anna|Ben)$/,
  async ({ browser, world }, text: string, name: string) => {
    const { list } = await listedItemOf(world, await sessionOf(world, "Ben"), text);
    const page = await openListsAs(browser, world, "Ben");
    await openListDetail(page, world, list.title);
    await assignTo(page, world, text, name);
  },
);

When(/^Anna assigns the item "([^"]*)" to herself$/, async ({ page, world }, text: string) => {
  await ensureSignedIn(page, world);
  const { list } = await listedItemOf(world, await sessionOf(world, ANNA), text);
  await openListDetail(page, world, list.title);
  await assignTo(page, world, text, ANNA);
});

When(/^Anna removes the assignee of the item "([^"]*)"$/, async ({ page }, text: string) => {
  const row = itemRowOf(page, text);
  await row.getByTestId("list-item-assignee").click();
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      new URL(response.url()).pathname.startsWith("/api/lists/items/"),
  );
  await row.getByTestId("list-item-assignee-option-unassigned").click();
  expect((await saved).ok()).toBe(true);
});

Then(
  /^Anna sees the item "([^"]*)" assigned to herself$/,
  async ({ page, world }, text: string) => {
    const { list } = await listedItemOf(world, await sessionOf(world, ANNA), text);
    await openListDetail(page, world, list.title);
    await expectAssignedTo(page, text, ANNA);
  },
);

Then(
  /^Anna reads the assignee of the item "([^"]*)" as "([^"]*)"$/,
  async ({ world, page }, text: string, name: string) => {
    await logListAssigneeDiagnostics(world, page, "Groceries", "desktop view-only");
    await expect(itemRowOf(page, text).getByTestId("list-item-assignee-status")).toContainText(
      name,
    );
  },
);

Then(/^the item "([^"]*)" has no assignee$/, async ({ page }, text: string) => {
  await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveAttribute(
    "aria-label",
    `Assign ${text}`,
  );
});

Then(
  /^the item "([^"]*)" shows as assigned without a name$/,
  async ({ page, world }, text: string) => {
    await logListAssigneeDiagnostics(world, page, "Groceries", "desktop no-access");
    await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveAttribute(
      "aria-label",
      `Assigned, change assignee of ${text}`,
    );
  },
);
