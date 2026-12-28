// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { FolderNotFoundError } from "./errors/folder-not-found-error.js";
import { isPlaceableFolder } from "./folders/is-placeable-folder.js";
import { lockOwnerFolders } from "../infrastructure/folders/lock-owner-folders.js";
import { insertListRow } from "../infrastructure/lists/insert-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import { publishListCreated } from "../events/publish-list-created.js";
import type { CreateListInput, ListOwner, ListRecord, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";
import { syncListTitleMentions } from "./mentions/sync-list-title-mentions.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const createList = (
  db: ModuleDatabase,
  actor: ListsActor,
  owner: ListOwner,
  input: CreateListInput,
): Promise<ListRecord> =>
  runAsActor(db, actor, async (tx) => {
    const folderId = input.folderId ?? null;
    if (folderId !== null) {
      await lockOwnerFolders(tx, owner);
    }
    if (!(await isPlaceableFolder(tx, owner, folderId))) {
      throw new FolderNotFoundError();
    }
    const row = await insertListRow(tx, randomUUID(), owner, input.title, input.listType, folderId);
    await syncListTitleMentions(tx, actor.userId, row, input.title);
    const list = toListRecord(row, await readMentionsOfList(tx, row.listId));
    await publishListCreated(tx, list);
    return list;
  });
