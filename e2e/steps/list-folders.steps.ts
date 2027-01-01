// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventsState, familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import { createListAs, getListAs, shareListAs } from "../support/factories/lists.js";
import {
  createListFolderAs,
  deleteListFolderAs,
  listListFoldersAs,
  renameListFolderAs,
} from "../support/factories/list-folders.js";
import type { JsonResponse, Session } from "../support/factories/instance-admin.js";
import type { ListFolderEntry, ListsWorld } from "../support/factories/types.js";
import { joinFamilyWithInvitation } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { listCardTitled } from "../support/list-screens.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { openListsPage } from "../support/list-pages/open-lists-page.js";
import { openPhonePath } from "../support/open-phone-path.js";
import { pageOpenedFor } from "../support/list-browsers/page-opened-for.js";
import { ownSessionOf } from "../support/own-session.js";
import { storedListNamed } from "../support/stored-list-named.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Lists in personal and family list folders";
const SCREEN_TAG = "@screen:";
const ANNA = "Anna";
const BEN = "Ben";
const CARA = "Cara";
const PERSONAL_SECTION = "lists-section-personal";
const POLL_TIMEOUT_MS = 10_000;
const POLL_INTERVAL_MS = 200;
const EXPECT_TIMEOUT_MS = 10_000;
const PERSONAL_SCOPE = "personal";
const FOLDER_CHAIN_LEVEL_LIMIT = 4;
const FAMILY_SCOPE = "family";
const LISTS_PATH = "/lists";
const TRASH_PATH = "/lists/trash";
const RESTORE_FOLDER_PATH = /^\/api\/list-folders\/[^/]+\/restore$/;

const listsOf = (world: ScenarioWorld): ListsWorld => {
  world.lists ??= { lists: {} };
  return world.lists;
};

const sessionFor = (world: ScenarioWorld, who: string): Promise<Session> =>
  who === ANNA ? ownSessionOf(world) : sessionOf(world, who);

const expectCreated = (response: JsonResponse, message: string): string => {
  expect(
    response.status,
    `${message} (status ${response.status}, body ${JSON.stringify(response.body)})`,
  ).toBe(201);
  return (response.body as { id: string }).id;
};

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

const listFolderNamed = async (
  world: ScenarioWorld,
  name: string,
  who: string = ANNA,
): Promise<ListFolderEntry> => {
  const session = await sessionFor(world, who);
  const live = await listListFoldersAs(world.api, session);
  const trashed = await listListFoldersAs(world.api, session, true);
  const folder = [...live, ...trashed].find((item) => item.name === name);
  if (folder === undefined) {
    throw new Error(`The list folder ${name} is not known for ${who}.`);
  }
  return folder;
};

const familyIdOfFolder = (folder: ListFolderEntry): string | null => folder.ownerFamilyId;

const waitUntilFolderListedFor = async (
  world: ScenarioWorld,
  folderId: string,
  who: string,
): Promise<void> => {
  const session = await sessionFor(world, who);
  await expect
    .poll(
      async () =>
        (await listListFoldersAs(world.api, session)).some((folder) => folder.id === folderId),
      { message: `${who} does not see the new list folder in time`, timeout: POLL_TIMEOUT_MS },
    )
    .toBe(true);
};

const createFolderAs = async (
  world: ScenarioWorld,
  name: string,
  familyId: string | null,
  parentId: string | null = null,
): Promise<string> => {
  const session = await ownSessionOf(world);
  const response = await createListFolderAs(
    world.api,
    session,
    { scope: familyId ? FAMILY_SCOPE : PERSONAL_SCOPE, name, parentId },
    familyId,
  );
  const id = expectCreated(response, `Anna could not create the list folder ${name}`);
  if (familyId) {
    await waitUntilFolderListedFor(world, id, ANNA);
    await waitUntilFolderListedFor(world, id, BEN);
  }
  return id;
};

const recordFolderStatus = (world: ScenarioWorld, response: JsonResponse): void => {
  listsOf(world).lastFolderStatus = response.status;
};

const createListInFolder = async (
  world: ScenarioWorld,
  title: string,
  folderId: string | null,
  familyId: string | null,
): Promise<string> => {
  const session = await ownSessionOf(world);
  const response = await createListAs(
    world.api,
    session,
    {
      scope: familyId ? FAMILY_SCOPE : PERSONAL_SCOPE,
      title,
      listType: "general",
      folderId,
    },
    familyId,
  );
  const id = expectCreated(response, `Anna could not create the list ${title}`);
  listsOf(world).lists[title] = { id, title, ownerName: ANNA, familyId };
  return id;
};

const createFamilyWithBen = async (world: ScenarioWorld, family: string): Promise<string> => {
  const annaSession = await ownSessionOf(world);
  const created = await createFamilyAs(world.api, annaSession, family);
  world.families.push(created);
  await joinFamilyWithInvitation(world.api, annaSession, await sessionOf(world, BEN), created.id);
  const events = eventsState(world);
  events.members[family] = [ANNA, BEN];
  events.people[`${family} admin`] = annaSession;
  return created.id;
};

const waitUntilFamilyFoldersListed = async (
  world: ScenarioWorld,
  familyId: string,
): Promise<void> => {
  const probeId = await createFolderAs(world, "Membership probe", familyId);
  await waitUntilFolderListedFor(world, probeId, BEN);
  const session = await ownSessionOf(world);
  const removed = await deleteListFolderAs(world.api, session, probeId, familyId);
  expect(removed.status, "Anna could not remove the membership probe folder").toBeLessThan(300);
};

const railFolderOf = (page: Page, folderId: string): Locator =>
  page.getByTestId(`rail-folder-${folderId}`);

const sectionOf = (page: Page, sectionId: string): Locator => page.getByTestId(sectionId);

const familySectionOf = (page: Page, familyId: string): Locator =>
  sectionOf(page, `lists-section-${familyId}`);

const phoneFolderRowOf = (page: Page, folderId: string): Locator =>
  page.getByTestId(`folder-row-${folderId}`);

const selectRailFolder = async (page: Page, folder: ListFolderEntry): Promise<void> => {
  await railFolderOf(page, folder.id).getByText(folder.name, { exact: true }).click();
};

const expandRailFolder = async (page: Page, folderId: string): Promise<void> => {
  const item = railFolderOf(page, folderId);
  if ((await item.getAttribute("aria-expanded")) === "false") {
    await item.press("ArrowRight");
  }
};

const openFolderActions = async (page: Page, folderId: string): Promise<void> => {
  await page.getByTestId(`folder-actions-${folderId}`).click();
};

const dialogOfRename = (page: Page): Locator => page.getByTestId("rename-folder-dialog");

const sharedLinkTitled = (page: Page, title: string): Locator =>
  page.getByTestId("lists-shared-link").filter({ hasText: title });

const trashFolderRowOf = (page: Page, name: string): Locator =>
  page.getByTestId("trash-folder-row").filter({ hasText: name });

Given(
  /^Anna and Ben belong to the family "([^"]*)" with no list folders$/,
  async ({ world }, family: string) => {
    const familyId = await createFamilyWithBen(world, family);
    await waitUntilFamilyFoldersListed(world, familyId);
  },
);

Given(
  /^Anna and Ben belong to the family "([^"]*)" with a list folder "([^"]*)"$/,
  async ({ world }, family: string, folderName: string) => {
    const familyId = await createFamilyWithBen(world, family);
    await createFolderAs(world, folderName, familyId);
  },
);

Given(
  /^Anna and Ben belong to the family "([^"]*)" with a list folder "([^"]*)" and a list "([^"]*)"$/,
  async ({ world }, family: string, folderName: string, title: string) => {
    const familyId = await createFamilyWithBen(world, family);
    const folderId = await createFolderAs(world, folderName, familyId);
    await createListInFolder(world, title, folderId, familyId);
  },
);

Given(/^Anna has a personal list folder "([^"]*)"$/, async ({ world }, name: string) => {
  await createFolderAs(world, name, null);
});

Given(
  /^Anna has a personal list folder "([^"]*)" with a list "([^"]*)"$/,
  async ({ world }, folderName: string, title: string) => {
    const folderId = await createFolderAs(world, folderName, null);
    await createListInFolder(world, title, folderId, null);
  },
);

Given(
  /^Anna has a personal list folder "([^"]*)" with a subfolder "([^"]*)" and a list "([^"]*)"$/,
  async ({ world }, folderName: string, subfolderName: string, title: string) => {
    const folderId = await createFolderAs(world, folderName, null);
    await createFolderAs(world, subfolderName, null, folderId);
    await createListInFolder(world, title, folderId, null);
  },
);

Given(
  /^Anna has a personal list folder "([^"]*)" with a list "([^"]*)" shared with "([^"]*)"$/,
  async ({ world }, folderName: string, title: string, sharee: string) => {
    const folderId = await createFolderAs(world, folderName, null);
    const listId = await createListInFolder(world, title, folderId, null);
    const recipient = await sessionOf(world, sharee.split(" ")[0] ?? sharee);
    const owner = await ownSessionOf(world);
    await expect
      .poll(
        async () =>
          (
            await shareListAs(world.api, owner, listId, {
              sharedWithUserId: recipient.userId,
              accessType: "view",
            })
          ).status,
        { message: `Anna could not share ${title} with ${sharee}`, timeout: 20_000 },
      )
      .toBe(201);
  },
);

Given(
  /^Anna has a personal list folder chain "([^"]*)" four levels deep$/,
  async ({ world }, baseName: string) => {
    let parentId: string | null = null;
    for (let level = 1; level <= FOLDER_CHAIN_LEVEL_LIMIT; level += 1) {
      parentId = await createFolderAs(world, `${baseName} ${level}`, null, parentId);
    }
  },
);

Given(/^Anna has deleted the list folder "([^"]*)"$/, async ({ world }, name: string) => {
  const folder = await listFolderNamed(world, name);
  const response = await deleteListFolderAs(
    world.api,
    await ownSessionOf(world),
    folder.id,
    familyIdOfFolder(folder),
  );
  expect(response.status, `Anna could not delete the list folder ${name}`).toBe(204);
});

const saveNewListFolder = async (page: Page, name: string): Promise<void> => {
  const dialog = page.getByTestId("lists-new-folder-dialog");
  await dialog.getByTestId("new-folder-name").fill(name);
  await dialog.getByTestId("new-folder-submit").click();
  await expect(dialog).toBeHidden({ timeout: POLL_TIMEOUT_MS });
};

When(
  /^Anna creates the personal list folder "([^"]*)" from the rail$/,
  async ({ page }, name: string) => {
    await page.getByTestId("rail-new-folder-in-personal").click();
    await saveNewListFolder(page, name);
  },
);

When(
  /^Anna creates the list "([^"]*)" in the list folder "([^"]*)"$/,
  async ({ page, world }, title: string, folderName: string) => {
    const folder = await listFolderNamed(world, folderName);
    await selectRailFolder(page, folder);
    await expect(page).toHaveURL(new RegExp(`/lists/folder-${folder.id}`));
    await page.getByTestId("lists-new-list").click();
    await page.getByTestId("new-list-title").fill(title);
    await page.getByTestId("new-list-submit").click();
    await expect(page.getByTestId("create-list-dialog")).toHaveCount(0);
  },
);

When(
  /^Anna chooses New list folder in the section of the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await page.getByTestId(`rail-new-folder-in-${familyIdNamed(world, family)}`).click();
  },
);

When(
  /^Anna creates the personal list folder "([^"]*)" at the top level$/,
  async ({ world }, name: string) => {
    const response = await createListFolderAs(world.api, await ownSessionOf(world), {
      scope: PERSONAL_SCOPE,
      name,
      parentId: null,
    });
    recordFolderStatus(world, response);
  },
);

When(
  /^Anna creates the list folder "([^"]*)" inside "([^"]*)"$/,
  async ({ world }, name: string, parentName: string) => {
    const parent = await listFolderNamed(world, parentName);
    const response = await createListFolderAs(world.api, await ownSessionOf(world), {
      scope: PERSONAL_SCOPE,
      name,
      parentId: parent.id,
    });
    recordFolderStatus(world, response);
  },
);

When(
  /^Cara tries to rename the list folder "([^"]*)" to "([^"]*)"$/,
  async ({ world }, name: string, newName: string) => {
    const folder = await listFolderNamed(world, name);
    const response = await renameListFolderAs(
      world.api,
      await sessionOf(world, CARA),
      folder.id,
      newName,
    );
    recordFolderStatus(world, response);
  },
);

When(/^Cara tries to delete the list folder "([^"]*)"$/, async ({ world }, name: string) => {
  const folder = await listFolderNamed(world, name);
  const response = await deleteListFolderAs(world.api, await sessionOf(world, CARA), folder.id);
  recordFolderStatus(world, response);
});

When(/^Anna saves the new list folder "([^"]*)" in the dialog$/, async ({ page }, name: string) => {
  await saveNewListFolder(page, name);
});

When(
  /^Anna taps New list folder in the collections heading of the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await page
      .getByTestId(`lists-collections-new-folder-in-${familyIdNamed(world, family)}`)
      .click();
  },
);

When(
  /^Anna opens the list folder "([^"]*)" on the phone$/,
  async ({ page, world }, name: string) => {
    const folder = await listFolderNamed(world, name);
    await phoneFolderRowOf(page, folder.id).click();
  },
);

When(/^Anna deletes the list folder "([^"]*)"$/, async ({ page, world }, name: string) => {
  const folder = await listFolderNamed(world, name);
  if (!new URL(page.url()).pathname.startsWith(LISTS_PATH)) {
    await openListsPage(page);
  }
  await openFolderActions(page, folder.id);
  await page.getByTestId("folder-action-delete").click();
  await page.getByTestId("delete-list-folder-confirm").click();
  await expect(page.getByTestId(`folder-actions-${folder.id}`)).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
});

When(
  /^Anna moves the list "([^"]*)" to the list folder "([^"]*)"$/,
  async ({ page }, title: string, folderName: string) => {
    await listCardTitled(page, title).click();
    await page.getByTestId("list-actions").click();
    await page.getByTestId("list-action-move").click();
    const dialog = page.getByTestId("list-move-dialog");
    await dialog.getByRole("treeitem").filter({ hasText: folderName }).click();
    await dialog.getByTestId("list-move-submit").click();
    await expect(dialog).toBeHidden({ timeout: POLL_TIMEOUT_MS });
  },
);

When(/^Anna restores the list folder "([^"]*)" from the Trash$/, async ({ page }, name: string) => {
  const row = trashFolderRowOf(page, name);
  const restored = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      RESTORE_FOLDER_PATH.test(new URL(response.url()).pathname),
  );
  await row.getByTestId("trash-folder-restore").click();
  if ((await restored).ok()) {
    await expect(row).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
  }
});

When(/^Ben opens the lists page on a desktop screen$/, async ({ browser, world }) => {
  await openListsAs(browser, world, BEN);
});

When(/^Cara opens the lists page on a desktop screen$/, async ({ browser, world }) => {
  await openListsAs(browser, world, CARA);
});

When(
  /^Ben renames the list folder "([^"]*)" to "([^"]*)"$/,
  async ({ world }, name: string, newName: string) => {
    const page = pageOpenedFor(world, BEN);
    const folder = await listFolderNamed(world, name, BEN);
    await openFolderActions(page, folder.id);
    await page.getByTestId("folder-action-rename").click();
    const dialog = dialogOfRename(page);
    await dialog.getByRole("textbox").fill(newName);
    await dialog.getByRole("button", { name: /save|rename/i }).click();
    await expect(dialog).toBeHidden({ timeout: POLL_TIMEOUT_MS });
  },
);

Then(
  /^the rail shows the list folder "([^"]*)" under Personal$/,
  async ({ page, world, $tags }, name: string) => {
    const folder = await listFolderNamed(world, name);
    await expect(
      sectionOf(page, PERSONAL_SECTION).getByTestId(`rail-folder-${folder.id}`),
    ).toBeVisible({
      timeout: EXPECT_TIMEOUT_MS,
    });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the list folder "([^"]*)" shows (\d+) lists?$/,
  async ({ page, world, $tags }, name: string, count: string) => {
    const folder = await listFolderNamed(world, name);
    await expect(railFolderOf(page, folder.id)).toContainText(
      new RegExp(`^${folder.name}\\s*${count}(?!\\d)`),
      {
        timeout: EXPECT_TIMEOUT_MS,
      },
    );
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^Ben sees the list folder "([^"]*)" under the family "([^"]*)"$/,
  async ({ world, $tags }, name: string, family: string) => {
    const page = pageOpenedFor(world, BEN);
    const familyId = familyIdNamed(world, family);
    const folder = await listFolderNamed(world, name);
    await waitUntilFolderListedFor(world, folder.id, BEN);
    await openListsPage(page);
    await expect(
      familySectionOf(page, familyId).getByTestId(`rail-folder-${folder.id}`),
    ).toBeVisible({
      timeout: EXPECT_TIMEOUT_MS,
    });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^Anna sees the list folder "([^"]*)" under the family "([^"]*)"$/,
  async ({ page, world, $tags }, name: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const folder = await listFolderNamed(world, name);
    await openListsPage(page);
    await expect(
      familySectionOf(page, familyId).getByTestId(`rail-folder-${folder.id}`),
    ).toBeVisible({
      timeout: EXPECT_TIMEOUT_MS,
    });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the collections screen shows the list folder "([^"]*)" under the family "([^"]*)"$/,
  async ({ page, world, $tags }, name: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const folder = await listFolderNamed(world, name);
    if (new URL(page.url()).pathname !== LISTS_PATH) {
      await openPhonePath(page, LISTS_PATH);
    }
    await expect(
      page
        .getByTestId(`lists-collections-section-${familyId}`)
        .getByTestId(`folder-row-${folder.id}`),
    ).toBeVisible({
      timeout: EXPECT_TIMEOUT_MS,
    });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the list folder "([^"]*)" shows the list "([^"]*)"$/,
  async ({ page, world, $tags }, name: string, title: string) => {
    const folder = await listFolderNamed(world, name);
    await selectRailFolder(page, folder);
    await expect(listCardTitled(page, title)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
    await captureTaggedScreen(page, $tags);
  },
);

Then(/^the list folder "([^"]*)" shows no list$/, async ({ world }, name: string) => {
  await expect
    .poll(async () => (await listFolderNamed(world, name)).listCount, {
      message: `The list folder ${name} still holds lists`,
      timeout: POLL_TIMEOUT_MS,
      intervals: [POLL_INTERVAL_MS],
    })
    .toBe(0);
});

Then(
  /^the list folder "([^"]*)" shows the subfolder "([^"]*)"$/,
  async ({ page, world, $tags }, name: string, subfolderName: string) => {
    const folder = await listFolderNamed(world, name);
    const subfolder = await listFolderNamed(world, subfolderName);
    await selectRailFolder(page, folder);
    // The subfolder can arrive after the folder, and a folder with no children yet cannot expand.
    await expect(async () => {
      await expandRailFolder(page, folder.id);
      await expect(railFolderOf(page, subfolder.id)).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: EXPECT_TIMEOUT_MS });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the list folder screen shows the subfolder "([^"]*)"$/,
  async ({ page, world }, subfolderName: string) => {
    const subfolder = await listFolderNamed(world, subfolderName);
    await expect(phoneFolderRowOf(page, subfolder.id)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  },
);

Then(
  /^the list folder screen shows the list "([^"]*)"$/,
  async ({ page, $tags }, title: string) => {
    await expect(listCardTitled(page, title)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the rail does not show the list folder "([^"]*)"$/,
  async ({ page, world }, name: string) => {
    const folder = await listFolderNamed(world, name);
    await expect(railFolderOf(page, folder.id)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
  },
);

Then(/^the list "([^"]*)" is listed in All lists$/, async ({ page }, title: string) => {
  await openListsPage(page, "/lists/all");
  await expect(listCardTitled(page, title)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

Then(/^the list "([^"]*)" is not listed in All lists$/, async ({ page }, title: string) => {
  await openListsPage(page, "/lists/all");
  await expect(listCardTitled(page, title)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
});

Then(/^the list "([^"]*)" is in no list folder$/, async ({ world }, title: string) => {
  const list = storedListNamed(world, title);
  const response = await getListAs(world.api, await ownSessionOf(world), list.id, list.familyId);
  expect(response.status, `Anna could not read the list ${title}`).toBe(200);
  expect((response.body as { folderId: string | null }).folderId).toBeNull();
});

Then(/^Ben does not see the list "([^"]*)"$/, async ({ browser, world }, title: string) => {
  const page = await openListsAs(browser, world, BEN);
  await expect(page.getByTestId("lists-shared-empty")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  await expect(sharedLinkTitled(page, title)).toHaveCount(0);
  await expect(listCardTitled(page, title)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
});

Then(/^Ben sees the list "([^"]*)" with no list folder$/, async ({ world }, title: string) => {
  const page = pageOpenedFor(world, BEN);
  const list = storedListNamed(world, title);
  await sharedLinkTitled(page, title).click();
  await expect(page).toHaveURL(new RegExp(`/lists/shared-[^/]+/${list.id}`));
  const response = await getListAs(world.api, await sessionOf(world, BEN), list.id, list.familyId);
  expect(response.status, `Ben could not read the list ${title}`).toBe(200);
  expect((response.body as { folderId: string | null }).folderId).toBeNull();
  await expect(page.locator('[data-testid^="rail-folder-"]')).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
});

Then(/^Cara sees no list folder of the family "([^"]*)"$/, async ({ world }, family: string) => {
  const page = pageOpenedFor(world, CARA);
  await expect(familySectionOf(page, familyIdNamed(world, family))).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
});

Then(
  /^Cara cannot create a list in the list folder "([^"]*)"$/,
  async ({ world }, name: string) => {
    const folder = await listFolderNamed(world, name);
    const response = await createListAs(world.api, await sessionOf(world, CARA), {
      scope: PERSONAL_SCOPE,
      title: `Cara in ${name}`,
      listType: "general",
      folderId: folder.id,
    });
    expect(response.status, `Cara could create a list in ${name}`).toBe(404);
  },
);

Then(/^the list folder is created$/, async ({ world }) => {
  expect(listsOf(world).lastFolderStatus).toBe(201);
});

Then(/^the list folder is refused as nested too deep$/, async ({ world }) => {
  expect(listsOf(world).lastFolderStatus).toBe(400);
});

Then(/^the list folder name is refused as already taken$/, async ({ world }) => {
  expect(listsOf(world).lastFolderStatus).toBe(409);
});

Then(/^Cara is told the list folder cannot be found$/, async ({ world }) => {
  expect(listsOf(world).lastFolderStatus).toBe(404);
});

Then(/^Anna is told the list folder name is already taken$/, async ({ page }) => {
  await expect(
    page.getByTestId("toast").filter({ hasText: "A folder with this name already exists" }),
  ).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

Then(/^the list folder "([^"]*)" stays in the Trash$/, async ({ page }, name: string) => {
  if (!new URL(page.url()).pathname.startsWith(TRASH_PATH)) {
    await openListsPage(page, TRASH_PATH);
  }
  await expect(trashFolderRowOf(page, name)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

Then(
  /^the list folder "([^"]*)" does not show the subfolder "([^"]*)"$/,
  async ({ page, world }, name: string, subfolderName: string) => {
    const folder = await listFolderNamed(world, name);
    const subfolder = await listFolderNamed(world, subfolderName);
    await expect(railFolderOf(page, folder.id)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
    await selectRailFolder(page, folder);
    await expandRailFolder(page, folder.id);
    await expect(railFolderOf(page, subfolder.id)).toHaveCount(0, {
      timeout: EXPECT_TIMEOUT_MS,
    });
  },
);

Then(/^Ben's Trash lists the list folder "([^"]*)"$/, async ({ world }, name: string) => {
  const folders = await listListFoldersAs(world.api, await sessionOf(world, BEN), true);
  expect(folders.map((folder) => folder.name)).toContain(name);
});

Then(/^Cara's Trash lists no list folder "([^"]*)"$/, async ({ world }, name: string) => {
  const folders = await listListFoldersAs(world.api, await sessionOf(world, CARA), true);
  expect(folders.map((folder) => folder.name)).not.toContain(name);
});
