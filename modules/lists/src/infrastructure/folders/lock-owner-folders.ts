// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { ownerLockKey } from "../../domain/folders/owner-lock-key.js";
import type { ListOwner } from "../../types.js";

export const lockOwnerFolders = async (tx: ModuleTransaction, owner: ListOwner): Promise<void> => {
  const key = ownerLockKey(owner);
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
};
