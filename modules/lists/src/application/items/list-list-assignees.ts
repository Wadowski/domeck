// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withListsMentionsContext, type ModuleDatabase } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { findAssignedUserIds } from "../../infrastructure/items/find-assigned-user-ids.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import type { ListOutcome, ListsActor } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { readListAudienceUserIds } from "../mentions/read-list-audience-user-ids.js";
import { runAsActor } from "../run-as-actor.js";

export const listListAssignees = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<MentionCandidate[]>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<MentionCandidate[]>> => {
    const list = await findListRow(tx, listId);
    if (list === null || list.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const access = await loadListAccess(tx, list, actor.userId);
    if (access === null) {
      return { outcome: "not-found" };
    }
    await withListsMentionsContext(tx);
    const audienceUserIds = new Set(await readListAudienceUserIds(tx, list));
    const assignedUserIds = (await findAssignedUserIds(tx, list.listId)).filter((userId) =>
      audienceUserIds.has(userId),
    );
    if (assignedUserIds.length === 0) {
      return { outcome: "found", value: [] };
    }
    return { outcome: "found", value: await findActiveDisplayNames(tx, assignedUserIds) };
  });
