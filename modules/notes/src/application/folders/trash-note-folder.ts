// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { publishNoteFolderUpdated } from "../../events/folders/publish-note-folder-updated.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { NoteFolderOutcome, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { isFolderVisible, toFolderIndex } from "@offgrid/contracts";

export const trashNoteFolder = (
  db: ModuleDatabase,
  actor: NotesActor,
  folderId: string,
): Promise<NoteFolderOutcome<null>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<null>> => {
    const target = await findFolderRow(tx, folderId);
    if (target === null) {
      return { outcome: "not-found" };
    }
    const folders = toFolderIndex(await loadOwnerFolderRows(tx, folderOwner(target)));
    if (!isFolderVisible(folders, folderId)) {
      return { outcome: "not-found" };
    }
    const row = await updateFolderRow(tx, folderId, { deletedAt: new Date() });
    await publishNoteFolderUpdated(tx, row);
    return { outcome: "found", value: null };
  });
