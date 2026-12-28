// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { isHiddenFolder } from "../../domain/folders/is-hidden-folder.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { countListsByFolder } from "../../infrastructure/folders/count-lists-by-folder.js";
import { toListFolderRecord } from "../../infrastructure/folders/to-list-folder-record.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { ListFolderOutcome, ListFolderRecord, ListsActor } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { loadOwnedFolder } from "./load-owned-folder.js";

export const renameListFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  folderId: string,
  name: string,
): Promise<ListFolderOutcome<ListFolderRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderOutcome<ListFolderRecord>> => {
    const owned = await loadOwnedFolder(tx, folderId);
    if (owned === null || isHiddenFolder(owned.folders, folderId)) {
      return { outcome: "not-found" };
    }
    const owner = folderOwner(owned.target);
    if (await findSiblingNameTaken(tx, owner, owned.target.parentId, name, folderId)) {
      return { outcome: "name-taken" };
    }
    const row = await updateFolderRow(tx, folderId, { name });
    const counts = await countListsByFolder(tx, [folderId]);
    return { outcome: "found", value: toListFolderRecord(row, counts.get(folderId) ?? 0) };
  });
