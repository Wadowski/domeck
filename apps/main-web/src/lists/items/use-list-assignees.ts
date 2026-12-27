// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "../../session/use-session.js";
import { useListsChanged } from "../use-lists-changed.js";
import { readAssignedPeople } from "./read-assigned-people.js";
import { readAudiencePeople } from "./read-audience-people.js";
import { toAssigneeCaller } from "./to-assignee-caller.js";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListItemAssigneeOption, LoadedAssignedPeople, LoadedListPeople } from "./types.js";

const NOTHING_LOADED: LoadedListPeople = { listId: null, people: [] };
const NOTHING_ASSIGNED: LoadedAssignedPeople = { listId: null, people: null };

export const useListAssignees = (
  listId: string | null,
  familyId: string | null,
  assigneeUserIds: readonly string[],
): readonly ListItemAssigneeOption[] => {
  const session = useSession();
  const [audience, setAudience] = useState<LoadedListPeople>(NOTHING_LOADED);
  const [assigned, setAssigned] = useState<LoadedAssignedPeople>(NOTHING_ASSIGNED);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((current) => current + 1), []);
  const assigneeKey = [...new Set(assigneeUserIds)].sort().join(",");

  useListsChanged(reload);

  useEffect(() => {
    if (listId === null) {
      return;
    }
    let active = true;
    void readAudiencePeople(listId, familyId).then((people) => {
      if (active) {
        setAudience({ listId, people });
      }
    });
    return () => {
      active = false;
    };
  }, [listId, familyId, revision]);

  useEffect(() => {
    if (listId === null) {
      return;
    }
    let active = true;
    void readAssignedPeople(listId).then((people) => {
      if (active) {
        setAssigned({ listId, people });
      }
    });
    return () => {
      active = false;
    };
  }, [listId, revision, assigneeKey]);

  return useMemo(() => {
    const caller = toAssigneeCaller(session);
    const people = audience.listId === listId ? audience.people : [];
    const assignees = assigned.listId === listId ? (assigned.people ?? []) : [];
    const options = toAssigneeOptions(caller, people, assignees);
    const confirmed = assigned.listId === listId && assigned.people !== null;
    if (!confirmed) {
      return options;
    }
    const confirmedIds = new Set(assignees.map((person) => person.userId));
    const assignedIds = new Set(assigneeKey === "" ? [] : assigneeKey.split(","));
    return options.filter(
      (option) =>
        option.value === caller?.value ||
        confirmedIds.has(option.value) ||
        !assignedIds.has(option.value),
    );
  }, [session, listId, audience, assigned, assigneeKey]);
};
