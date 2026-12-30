// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@domeck/access-control";
import type { ModuleTransaction } from "@domeck/db";
import { accessRefusalOf } from "../../domain/lists/access-refusal-of.js";
import type { ListAccessRefusal, ListRow, ListsActor } from "../../types.js";
import { loadListAccess } from "./load-list-access.js";

export const refuseListAccess = async (
  tx: ModuleTransaction,
  list: ListRow,
  actor: ListsActor,
  required: AccessType,
): Promise<ListAccessRefusal | null> => {
  if (list.familyId !== null && list.familyId === actor.familyId) {
    return null;
  }
  return accessRefusalOf(await loadListAccess(tx, list, actor.userId), required);
};
