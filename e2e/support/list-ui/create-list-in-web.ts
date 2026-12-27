// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { ensureSignedIn } from "../ensure-signed-in.js";
import type { ScenarioWorld } from "../fixtures.js";
import { openListsPage } from "../list-pages/open-lists-page.js";
import { submitNewList } from "./submit-new-list.js";

export const createListInWeb = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  listType: "general" | "shopping",
  familyId?: string,
): Promise<string> => {
  await ensureSignedIn(page, world);
  await openListsPage(page);
  return submitNewList(page, title, listType, familyId);
};
