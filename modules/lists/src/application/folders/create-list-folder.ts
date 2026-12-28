// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  isFolderVisible,
  isWithinFolderDepthLimit,
  newFolderDepth,
  toFolderIndex,
} from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { randomUUID } from "node:crypto";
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
    if (input.parentId !== null && !isFolderVisible(folders, input.parentId)) {
      return { outcome: "not-found" };
    }
    if (!isWithinFolderDepthLimit(newFolderDepth(folders, input.parentId))) {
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
