// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page, type Response } from "@playwright/test";
import { headersFor } from "./factories/notes.js";
import type { ScenarioWorld } from "./fixtures.js";
import { ownSessionOf } from "./own-session.js";
import { storedListNamed } from "./stored-list-named.js";

// Temporary CI diagnostics for OG-373: logs what the server returns for a list's assignees and
// audience as the signed-in account, and the responses the web page itself receives after a reload.
// Remove once the CI failures are understood.
const ASSIGNEE_ROUTE = /\/(assignees|mentionables)$/;

export const logListAssigneeDiagnostics = async (
  world: ScenarioWorld,
  page: Page,
  title: string,
  label: string,
): Promise<void> => {
  const session = await ownSessionOf(world);
  const list = storedListNamed(world, title);
  for (const path of ["assignees", "mentionables"]) {
    const response = await world.api.get(`/api/lists/${list.id}/${path}`, {
      headers: headersFor(session),
    });
    process.stdout.write(
      `[OG-373 diagnostics ${label}] api ${path} ${response.status()} ${await response.text()}\n`,
    );
  }

  const pageResponses: Promise<string>[] = [];
  page.on("response", (response: Response) => {
    const url = response.url();
    if (url.includes(`/lists/${list.id}/`) && ASSIGNEE_ROUTE.test(url)) {
      pageResponses.push(
        response.text().then(
          (body) => `${response.status()} ${url} ${body}`,
          () => `${response.status()} ${url} <no body>`,
        ),
      );
    }
  });
  await page.reload();
  await expect.poll(() => pageResponses.length).toBeGreaterThanOrEqual(2);
  for (const entry of await Promise.all(pageResponses)) {
    process.stdout.write(`[OG-373 diagnostics ${label}] page ${entry}\n`);
  }
};
