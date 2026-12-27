// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { headersFor } from "./factories/notes.js";
import type { ScenarioWorld } from "./fixtures.js";
import { ownSessionOf } from "./own-session.js";
import { storedListNamed } from "./stored-list-named.js";

// Temporary CI diagnostics for OG-373: logs what the server returns for a list's assignees and
// audience, as the signed-in account, and what the browser page gets for the same URL. Remove once
// the CI failures are understood.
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
    const browser = await page.evaluate(async (url: string) => {
      const reply = await fetch(url, { credentials: "include" });
      return `${reply.status} ${await reply.text()}`;
    }, `/api/lists/${list.id}/${path}`);
    process.stdout.write(`[OG-373 diagnostics ${label}] browser ${path} ${browser}\n`);
  }
};
