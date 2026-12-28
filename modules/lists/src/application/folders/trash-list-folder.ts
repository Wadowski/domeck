// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { ListFolderOutcome, ListsActor } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { applyFolderVisibility } from "./apply-folder-visibility.js";
import { loadOwnedFolder } from "./load-owned-folder.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { lockOwnerFolders } from "../../infrastructure/folders/lock-owner-folders.js";
import { isFolderVisible } from "@offgrid/contracts";

export const trashListFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  folderId: string,
): Promise<ListFolderOutcome<null>> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderOutcome<null>> => {
    const target = await findFolderRow(tx, folderId);
    if (target === null) {
      return { outcome: "not-found" };
    }
    await lockOwnerFolders(tx, folderOwner(target));
    const owned = await loadOwnedFolder(tx, folderId);
    if (owned === null || !isFolderVisible(owned.folders, folderId)) {
      return { outcome: "not-found" };
    }
    await updateFolderRow(tx, folderId, { deletedAt: new Date() });
    await applyFolderVisibility(
      tx,
      await loadOwnerFolderRows(tx, folderOwner(owned.target)),
      folderId,
    );
    return { outcome: "found", value: null };
  });
