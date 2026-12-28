// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { countListsByFolder } from "../../infrastructure/folders/count-lists-by-folder.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toListFolderRecord } from "../../infrastructure/folders/to-list-folder-record.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { ListFolderOutcome, ListFolderRecord, ListsActor } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { applyFolderVisibility } from "./apply-folder-visibility.js";
import { loadOwnedFolder } from "./load-owned-folder.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { lockOwnerFolders } from "../../infrastructure/folders/lock-owner-folders.js";
import { isFolderHiddenByAncestor } from "@offgrid/contracts";

export const restoreListFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  folderId: string,
): Promise<ListFolderOutcome<ListFolderRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderOutcome<ListFolderRecord>> => {
    const target = await findFolderRow(tx, folderId);
    if (target === null) {
      return { outcome: "not-found" };
    }
    await lockOwnerFolders(tx, folderOwner(target));
    const owned = await loadOwnedFolder(tx, folderId);
    if (owned === null) {
      return { outcome: "not-found" };
    }
    if (owned.target.deletedAt === null) {
      return { outcome: "not-trashed" };
    }
    if (isFolderHiddenByAncestor(owned.folders, folderId)) {
      return { outcome: "not-found" };
    }
    const owner = folderOwner(owned.target);
    if (await findSiblingNameTaken(tx, owner, owned.target.parentId, owned.target.name, folderId)) {
      return { outcome: "name-taken" };
    }
    const row = await updateFolderRow(tx, folderId, { deletedAt: null });
    await applyFolderVisibility(tx, await loadOwnerFolderRows(tx, owner), folderId);
    const counts = await countListsByFolder(tx, [folderId]);
    return { outcome: "found", value: toListFolderRecord(row, counts.get(folderId) ?? 0) };
  });
