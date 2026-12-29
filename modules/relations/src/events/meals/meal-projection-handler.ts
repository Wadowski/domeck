// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { mealCreatedV1, mealVersionPublishedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { findStoredLinkableEntity } from "../../infrastructure/linkable-entities/find-stored-linkable-entity.js";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { upsertLinkableEntityState } from "../../infrastructure/linkable-entities/upsert-linkable-entity-state.js";
import { requireOwner } from "../require-owner.js";

export const mealProjectionHandler = (
  db: ModuleDatabase,
  event: EventOf<typeof mealCreatedV1> | EventOf<typeof mealVersionPublishedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    const endpoint = { entityType: "meal", entityId: event.payload.mealId } as const;
    const stored = await findStoredLinkableEntity(tx, endpoint);
    if (stored !== null && stored.sourceVersion >= event.sourceVersion) {
      return;
    }
    await upsertLinkableEntityState(tx, {
      endpoint,
      owner,
      containerId: null,
      title: event.payload.title,
      deletedAt: null,
      linksGovernedByEnd: false,
      sourceVersion: event.sourceVersion,
    });
  });
