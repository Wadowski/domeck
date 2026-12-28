// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findOwnFamilyIds } from "../../infrastructure/shares/find-own-family-ids.js";
import type { ListFolderRecord, ListOwner, ListsActor } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { listOwnerFolders } from "./list-owner-folders.js";

export const listListFolders = (
  db: ModuleDatabase,
  actor: ListsActor,
  trashed: boolean,
): Promise<ListFolderRecord[]> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderRecord[]> => {
    const familyIds = await findOwnFamilyIds(tx, actor.userId);
    const owners: ListOwner[] = [
      { ownerUserId: actor.userId, ownerFamilyId: null },
      ...familyIds.map((familyId) => ({ ownerUserId: null, ownerFamilyId: familyId })),
    ];
    const groups: ListFolderRecord[][] = [];
    for (const owner of owners) {
      groups.push(await listOwnerFolders(tx, owner, trashed));
    }
    return groups.flat();
  });
