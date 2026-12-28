// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { isHiddenFolder } from "../../domain/folders/is-hidden-folder.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { ListFolderOutcome, ListsActor } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { applyFolderVisibility } from "./apply-folder-visibility.js";
import { loadOwnedFolder } from "./load-owned-folder.js";

export const trashListFolder = (
  db: ModuleDatabase,
  actor: ListsActor,
  folderId: string,
): Promise<ListFolderOutcome<null>> =>
  runAsActor(db, actor, async (tx): Promise<ListFolderOutcome<null>> => {
    const owned = await loadOwnedFolder(tx, folderId);
    if (owned === null || isHiddenFolder(owned.folders, folderId)) {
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
