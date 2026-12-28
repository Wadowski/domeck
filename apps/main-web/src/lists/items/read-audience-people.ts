// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../../api/web-api-client.js";
import { isForbiddenError } from "./is-forbidden-error.js";
import { readFamilyPeople } from "./read-family-people.js";
import type { ListAssigneePerson } from "./types.js";

export const readAudiencePeople = (
  listId: string,
  familyId: string | null,
): Promise<ListAssigneePerson[]> =>
  webListsClient.listListMentionables(listId).then(
    (page) => page.users,
    (error: unknown) => (isForbiddenError(error) ? [] : readFamilyPeople(familyId)),
  );
