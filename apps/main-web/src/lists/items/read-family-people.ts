// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listFamilyMembers } from "../../families/list-family-members.js";
import type { ListAssigneePerson } from "./types.js";

export const readFamilyPeople = (familyId: string | null): Promise<ListAssigneePerson[]> =>
  familyId === null
    ? Promise.resolve([])
    : listFamilyMembers(familyId).then(
        (members) =>
          members.map((member) => ({ userId: member.userId, displayName: member.displayName })),
        () => [],
      );
