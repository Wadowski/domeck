// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { eventually } from "./eventually.js";
import type { Session } from "./factories/instance-admin.js";
import { headersFor } from "./factories/notes.js";
import type { ScenarioWorld } from "./fixtures.js";
import { MEMBER_READY_TIMEOUT_MS } from "./timing.js";
import type { ListedItem } from "./types.js";

export const waitUntilAssigneeNamed = async (
  world: ScenarioWorld,
  session: Session,
  list: ListedItem["list"],
  assigneeUserId: string,
): Promise<void> => {
  await eventually(
    async () => {
      const response = await world.api.get(`/api/lists/${list.id}/assignees`, {
        headers: headersFor(session, list.familyId),
      });
      const body = (await response.json()) as { users?: { userId: string }[] };
      if (!body.users?.some((user) => user.userId === assigneeUserId)) {
        throw new Error(`${list.title} cannot name its assignee yet`);
      }
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: 200 },
  );
};
