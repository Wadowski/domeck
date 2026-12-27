// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ScenarioWorld } from "../fixtures.js";
import type { Session } from "../factories/instance-admin.js";
import { headersFor } from "../factories/notes.js";
import { eventually } from "../eventually.js";
import { MEMBER_READY_TIMEOUT_MS } from "../timing.js";

const SHARE_TARGET_PAGE_SIZE = 100;

export const isListedAsShareTarget = async (
  world: ScenarioWorld,
  sharerSession: Session,
  shareeUserId: string,
): Promise<boolean> => {
  let cursor: string | null = null;
  for (;;) {
    const response = await world.api.get("/api/notes/share-targets", {
      headers: headersFor(sharerSession),
      params:
        cursor === null
          ? { limit: SHARE_TARGET_PAGE_SIZE }
          : { limit: SHARE_TARGET_PAGE_SIZE, cursor },
      failOnStatusCode: false,
    });
    if (!response.ok()) {
      throw new Error(`listing the share targets failed with status ${response.status()}`);
    }
    const body = (await response.json()) as {
      users: { userId: string }[];
      nextCursor: string | null;
    };
    if (body.users.some((user) => user.userId === shareeUserId)) {
      return true;
    }
    if (body.nextCursor === null) {
      return false;
    }
    cursor = body.nextCursor;
  }
};

export const waitUntilShareTarget = async (
  world: ScenarioWorld,
  sharerSession: Session,
  shareeUserId: string,
  target: string,
): Promise<void> => {
  await eventually(
    async () => {
      if (!(await isListedAsShareTarget(world, sharerSession, shareeUserId))) {
        throw new Error(`${target} is not yet listed as a share target`);
      }
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: 200 },
  );
};
