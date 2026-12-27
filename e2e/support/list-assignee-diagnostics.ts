// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { headersFor } from "./factories/notes.js";
import type { ScenarioWorld } from "./fixtures.js";
import { ownSessionOf } from "./own-session.js";
import { storedListNamed } from "./stored-list-named.js";

// Temporary CI diagnostics for OG-373: logs what the server returns for a list's assignees and
// audience, as the signed-in account. Remove once the CI failures are understood.
export const logListAssigneeDiagnostics = async (
  world: ScenarioWorld,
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
      `[OG-373 diagnostics ${label}] ${path} ${response.status()} ${await response.text()}\n`,
    );
  }
};
