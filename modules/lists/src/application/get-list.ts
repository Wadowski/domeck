// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { toViewerList } from "../domain/lists/to-viewer-list.js";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import type { ListOutcome, ListRecord, ListsActor } from "../types.js";
import { loadListAccess } from "./access/load-list-access.js";
import { runAsActor } from "./run-as-actor.js";
import { readMentionsOfList } from "./mentions/read-mentions-of-list.js";

export const getList = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<ListRecord>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<ListRecord>> => {
    const row = await findListRow(tx, listId);
    const level = row === null ? null : await loadListAccess(tx, row, actor.userId);
    if (row === null || level === null) {
      return { outcome: "not-found" };
    }
    const list = toListRecord(row, await readMentionsOfList(tx, listId));
    return { outcome: "found", value: toViewerList(list, level) };
  });
