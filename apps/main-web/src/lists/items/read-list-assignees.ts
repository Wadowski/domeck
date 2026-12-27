// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readAssignedPeople } from "./read-assigned-people.js";
import { readAudiencePeople } from "./read-audience-people.js";
import type { LoadedListAssignees } from "./types.js";

export const readListAssignees = async (
  listId: string,
  familyId: string | null,
): Promise<Omit<LoadedListAssignees, "listId">> => {
  const [people, assignees] = await Promise.all([
    readAudiencePeople(listId, familyId),
    readAssignedPeople(listId),
  ]);
  return { people, assignees };
};
