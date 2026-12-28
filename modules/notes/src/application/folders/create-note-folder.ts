// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteFolderCreated } from "../../events/folders/publish-note-folder-created.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { insertFolderRow } from "../../infrastructure/folders/insert-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import type {
  CreateNoteFolderInput,
  NoteFolderOutcome,
  NoteFolderRecord,
  NoteOwner,
  NotesActor,
} from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import {
  folderDepth,
  isFolderVisible,
  isWithinFolderDepthLimit,
  toFolderIndex,
} from "@offgrid/contracts";

export const createNoteFolder = (
  db: ModuleDatabase,
  actor: NotesActor,
  owner: NoteOwner,
  input: CreateNoteFolderInput,
): Promise<NoteFolderOutcome<NoteFolderRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<NoteFolderRecord>> => {
    const folders = toFolderIndex(await loadOwnerFolderRows(tx, owner));
    if (input.parentId !== null && !isFolderVisible(folders, input.parentId)) {
      return { outcome: "not-found" };
    }
    const parentDepth = input.parentId === null ? 0 : folderDepth(folders, input.parentId);
    if (!isWithinFolderDepthLimit(parentDepth + 1)) {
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
    await publishNoteFolderCreated(tx, row);
    return { outcome: "found", value: toNoteFolderRecord(row, 0) };
  });
