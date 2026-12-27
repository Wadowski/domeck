// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page, type Response } from "@playwright/test";
import type { ScenarioWorld } from "./fixtures.js";
import { headersFor } from "./factories/notes.js";
import { sessionOf } from "./factories/calendar-events.js";
import { ownSessionOf } from "./own-session.js";
import { storedListNamed } from "./stored-list-named.js";

export const logListAssigneeDiagnostics = async (
  world: ScenarioWorld,
  title: string,
  label: string,
): Promise<void> => {
  const session = await ownSessionOf(world);
  const list = storedListNamed(world, title);
  const items = await world.api.get(`/api/lists/${list.id}/items`, {
    headers: headersFor(session),
  });
  const itemBody = (await items.json()) as {
    items?: { text: string; assigneeUserId: string | null }[];
  };
  for (const item of itemBody.items ?? []) {
    process.stdout.write(
      `[OG-373 diagnostics ${label}] item ${item.text} assigneeUserId=${item.assigneeUserId}\n`,
    );
  }
  const owner = await sessionOf(world, "Anna");
  const ownerAudience = await world.api.get(`/api/lists/${list.id}/mentionables`, {
    headers: headersFor(owner),
  });
  process.stdout.write(
    `[OG-373 diagnostics ${label}] owner mentionables ${ownerAudience.status()} ${await ownerAudience.text()}\n`,
  );
  for (const path of ["assignees", "mentionables"]) {
    const response = await world.api.get(`/api/lists/${list.id}/${path}`, {
      headers: headersFor(session),
    });
    process.stdout.write(
      `[OG-373 diagnostics ${label}] api ${path} ${response.status()} ${await response.text()}\n`,
    );
  }
};

export const watchAssigneeResponses = (world: ScenarioWorld, page: Page, listId: string) => {
  const entries: Promise<string>[] = [];
  let firstBearer: string | undefined;
  let firstRequest: { url: string; headers: Record<string, string> } | undefined;
  page.on("response", (response: Response) => {
    const url = response.url();
    if (url.includes(`/lists/${listId}/`) && /\/(assignees|mentionables)$/.test(url)) {
      const headers = response.request().headers();
      firstBearer ??= headers.authorization;
      firstRequest ??= { url, headers };
      const sent = `auth=${Boolean(headers.authorization)} cookie=${Boolean(headers.cookie)}`;
      entries.push(
        response.text().then(
          (body) => `${response.status()} ${sent} ${url} ${body}`,
          () => `${response.status()} ${sent} ${url} <no body>`,
        ),
      );
    }
  });
  return async (label: string): Promise<void> => {
    await expect
      .poll(() => entries.length, { timeout: 10_000 })
      .toBeGreaterThanOrEqual(2)
      .catch(() => undefined);
    for (const entry of await Promise.all(entries)) {
      process.stdout.write(`[OG-373 diagnostics ${label}] page ${entry}\n`);
    }
    const own = await ownSessionOf(world);
    process.stdout.write(`[OG-373 diagnostics ${label}] test user id=${own.userId}\n`);
    if (firstRequest !== undefined) {
      const family = firstRequest.headers["x-offgrid-family-id"];
      const replay = await world.api.get(firstRequest.url, {
        headers: {
          authorization: firstRequest.headers.authorization ?? "",
          ...(family === undefined ? {} : { "x-offgrid-family-id": family }),
        },
      });
      process.stdout.write(
        `[OG-373 diagnostics ${label}] replay family=${family ?? "none"} ${replay.status()} ${await replay.text()}\n`,
      );
    }
    if (firstBearer !== undefined) {
      const me = await world.api.get("/api/me", { headers: { authorization: firstBearer } });
      const profile = me.ok() ? ((await me.json()) as { id: string; displayName: string }) : null;
      process.stdout.write(
        `[OG-373 diagnostics ${label}] browser identity ${me.status()} id=${profile?.id ?? "none"} name=${profile?.displayName ?? "none"}\n`,
      );
    }
  };
};
