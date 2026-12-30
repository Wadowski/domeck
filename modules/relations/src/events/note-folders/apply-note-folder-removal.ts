// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@domeck/db";
import { classifySourceVersion } from "@domeck/event-bus";
import { LinkableEntityOutOfOrderError } from "../../application/errors/linkable-entity-out-of-order-error.js";
import { findStoredLinkableContainer } from "../../infrastructure/linkable-containers/find-stored-linkable-container.js";
import { markLinkableContainerDeleted } from "../../infrastructure/linkable-containers/mark-linkable-container-deleted.js";
import type { LinkableContainerDeletion } from "../../types.js";

export const applyNoteFolderRemoval = async (
  tx: ModuleTransaction,
  removal: LinkableContainerDeletion,
): Promise<void> => {
  const stored = await findStoredLinkableContainer(tx, removal.entityType, removal.containerId);
  if (stored === null) {
    return;
  }
  const decision = classifySourceVersion(stored.sourceVersion, removal.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableEntityOutOfOrderError();
  }
  await markLinkableContainerDeleted(tx, removal);
};
