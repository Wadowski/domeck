// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "../../session/use-session.js";
import { useListsChanged } from "../use-lists-changed.js";
import { readListAssignees } from "./read-list-assignees.js";
import { toAssigneeCaller } from "./to-assignee-caller.js";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListItemAssigneeOption, LoadedListAssignees } from "./types.js";

const NOTHING_LOADED: LoadedListAssignees = { listId: null, people: [], assignees: [] };

export const useListAssignees = (
  listId: string | null,
  familyId: string | null,
  assigneeUserIds: readonly string[],
): readonly ListItemAssigneeOption[] => {
  const session = useSession();
  const [loaded, setLoaded] = useState<LoadedListAssignees>(NOTHING_LOADED);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((current) => current + 1), []);
  const assigneeKey = [...new Set(assigneeUserIds)].sort().join(",");

  useListsChanged(reload);

  useEffect(() => {
    if (listId === null) {
      return;
    }
    let active = true;
    void readListAssignees(listId, familyId).then((next) => {
      if (active) {
        setLoaded({ listId, ...next });
      }
    });
    return () => {
      active = false;
    };
  }, [listId, familyId, revision, assigneeKey]);

  return useMemo(() => {
    const current = loaded.listId === listId ? loaded : NOTHING_LOADED;
    return toAssigneeOptions(toAssigneeCaller(session), current.people, current.assignees);
  }, [session, listId, loaded]);
};
