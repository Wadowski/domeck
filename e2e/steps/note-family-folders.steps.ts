// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import { listNoteFoldersAs } from "../support/factories/note-folders.js";
import type { NotesWorld, StoredFolder } from "../support/factories/types.js";
import { joinFamilyWithInvitation } from "../support/family-sessions.js";
import { eventually } from "../support/eventually.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Note folders";
const SCREEN_TAG = "@screen:";
const PERSONAL_OWNER = "personal";
const ANNA = "Anna";
const BEN = "Ben";
const POLL_TIMEOUT_MS = 10_000;
const POLL_INTERVAL_MS = 200;

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  world.notes.folders ??= {};
  return world.notes;
};

const railOf = (page: Page) => page.getByTestId("collections-rail");

const dialogOf = (page: Page) => page.getByTestId("notes-new-folder-dialog");

const captureTaggedScreen = async (page: Page, tags: readonly string[]): Promise<void> => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag === undefined) {
    return;
  }
  await captureScreen(
    page,
    screenTag.slice(SCREEN_TAG.length),
    FEATURE,
    undefined,
    screenOptionsFor(tags),
  );
};

const folderNamedIn = async (
  world: ScenarioWorld,
  name: string,
  familyId: string | null,
): Promise<StoredFolder> => {
  const folders = await listNoteFoldersAs(
    world.api,
    await ownSessionOf(world),
    familyId ?? undefined,
  );
  const folder = folders.find((item) => item.name === name);
  if (folder === undefined) {
    throw new Error(`The note folder ${name} is not listed for Anna.`);
  }
  return { id: folder.id, ownerName: ANNA, familyId };
};

const familyFolderNames = async (world: ScenarioWorld, family: string, who: string) => {
  const folders = await listNoteFoldersAs(
    world.api,
    await sessionOf(world, who),
    familyIdNamed(world, family),
  );
  return folders.map((folder) => folder.name);
};

Given(
  /^Anna and Ben belong to the family "([^"]*)" with no folders$/,
  async ({ world }, family: string) => {
    const annaSession = await ownSessionOf(world);
    const created = await createFamilyAs(world.api, annaSession, family);
    world.families.push(created);
    await joinFamilyWithInvitation(world.api, annaSession, await sessionOf(world, BEN), created.id);
  },
);

When(
  /^Anna chooses New folder for the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await railOf(page)
      .getByTestId(`rail-new-folder-in-${familyIdNamed(world, family)}`)
      .click();
  },
);

When("Anna chooses the New folder button of the collections rail", async ({ page }) => {
  await railOf(page).getByTestId("rail-new-folder").click();
});

When(
  /^Anna taps New folder in the heading of the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await page.getByTestId(`folders-new-folder-in-${familyIdNamed(world, family)}`).click();
  },
);

When(
  /^Anna taps New folder in the empty state under the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await page.getByTestId(`folders-empty-${familyIdNamed(world, family)}-action`).click();
  },
);

When(
  /^Anna chooses "([^"]*)" in the Create in field of the New folder dialog$/,
  async ({ page, world }, family: string) => {
    await dialogOf(page)
      .getByTestId("new-folder-destination")
      .selectOption(familyIdNamed(world, family));
  },
);

Then(
  /^the New folder dialog creates in "([^"]*)"$/,
  async ({ page, world, $tags }, family: string) => {
    await expect(dialogOf(page)).toBeVisible();
    await expect(dialogOf(page).getByTestId("new-folder-destination")).toHaveValue(
      familyIdNamed(world, family),
    );
    await captureTaggedScreen(page, $tags);
  },
);

When(/^Anna creates the folder "([^"]*)" in it$/, async ({ page, world }, name: string) => {
  const destination = await dialogOf(page).getByTestId("new-folder-destination").inputValue();
  const familyId = destination === PERSONAL_OWNER ? null : destination;
  await dialogOf(page).getByTestId("new-folder-name").fill(name);
  await dialogOf(page).getByTestId("new-folder-submit").click();
  await expect(dialogOf(page)).toBeHidden();
  notesOf(world).folders = {
    ...notesOf(world).folders,
    [name]: await eventually(() => folderNamedIn(world, name, familyId), {
      timeout: POLL_TIMEOUT_MS,
      interval: POLL_INTERVAL_MS,
    }),
  };
});

Then(
  /^Ben sees the folder "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, name: string, family: string) => {
    await eventually(
      async () => {
        expect(await familyFolderNames(world, family, BEN)).toContain(name);
      },
      { timeout: POLL_TIMEOUT_MS, interval: POLL_INTERVAL_MS },
    );
  },
);
