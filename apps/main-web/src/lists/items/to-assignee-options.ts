// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListAssigneePerson, ListItemAssigneeOption } from "./types.js";

export const toAssigneeOptions = (
  caller: ListItemAssigneeOption | null,
  people: readonly ListAssigneePerson[],
  assignees: readonly ListAssigneePerson[],
): ListItemAssigneeOption[] => {
  const labels = new Map<string, string>();
  if (caller !== null) {
    labels.set(caller.value, caller.label);
  }
  for (const person of [...people, ...assignees]) {
    if (person.displayName !== null && !labels.has(person.userId)) {
      labels.set(person.userId, person.displayName);
    }
  }
  return [...labels].map(([value, label]) => ({ value, label }));
};
