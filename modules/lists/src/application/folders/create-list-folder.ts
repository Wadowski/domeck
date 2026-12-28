// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOLDER_MAX_DEPTH } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { randomUUID } from "node:crypto";
import { isHiddenFolder } from "../../domain/folders/is-hidden-folder.js";
import { newFolderDepth } from "../../domain/folders/new-folder-depth.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { insertFolderRow } from "../../infrastructure/folders/insert-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toListFolderRecord } from "../../infrastructure/folders/to-list-folder-record.js";
import type {
  CreateListFolderInput,
  ListFolderOutcome,
  ListFolderRecord,
  ListOwner,
  ListsActor,
} from "../../types.js";
import { runAsActor } from "../run-as-actor.js";

export const createListFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  owner: ListOwner,
  input: CreateListFolderInput,
): Promise<ListFolderOutcome<ListFolderRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderOutcome<ListFolderRecord>> => {
    const folders = toFolderIndex(await loadOwnerFolderRows(tx, owner));
    if (input.parentId !== null && isHiddenFolder(folders, input.parentId)) {
      return { outcome: "not-found" };
    }
    if (newFolderDepth(folders, input.parentId) > FOLDER_MAX_DEPTH) {
      return { outcome: "too-deep" };
    }
    if (await findSiblingNameTaken(tx, owner, input.parentId, input.name, null)) {
      return { outcome: "name-taken" };
    }
    const row = await insertFolderRow(tx, {
      folderId: randomUUID(),
      ...owner,
      parentId: input.parentId,
      name: input.name,
    });
    return { outcome: "found", value: toListFolderRecord(row, 0) };
  });
