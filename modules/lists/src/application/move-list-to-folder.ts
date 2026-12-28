// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { meetsAccess } from "../domain/lists/meets-access.js";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import { updateListFolder } from "../infrastructure/lists/update-list-folder.js";
import type { ListOutcome, ListRecord, ListsActor } from "../types.js";
import { loadListAccess } from "./access/load-list-access.js";
import { isPlaceableFolder } from "./folders/is-placeable-folder.js";
import { lockOwnerFolders } from "../infrastructure/folders/lock-owner-folders.js";
import { runAsActor } from "./run-as-actor.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const moveListToFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  folderId: string | null,
): Promise<ListOutcome<ListRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<ListRecord>> => {
    const listOfOwner = await findListRow(tx, listId);
    if (listOfOwner === null) {
      return { outcome: "not-found" };
    }
    await lockOwnerFolders(tx, {
      ownerUserId: listOfOwner.userId,
      ownerFamilyId: listOfOwner.familyId,
    });
    const existing = await findListRow(tx, listId);
    if (existing === null || existing.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const level = await loadListAccess(tx, existing, actor.userId);
    if (level === null) {
      return { outcome: "not-found" };
    }
    if (!meetsAccess(level, "manage")) {
      return { outcome: "forbidden" };
    }
    const owner = { ownerUserId: existing.userId, ownerFamilyId: existing.familyId };
    if (!(await isPlaceableFolder(tx, owner, folderId))) {
      return { outcome: "not-found" };
    }
    await updateListFolder(tx, listId, folderId);
    const row = await findListRow(tx, listId);
    if (row === null) {
      return { outcome: "not-found" };
    }
    return {
      outcome: "found",
      value: toListRecord(row, await readMentionsOfList(tx, listId)),
    };
  });
