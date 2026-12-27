// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../../api/web-api-client.js";
import type { ListAssigneePerson } from "./types.js";

export const readAssignedPeople = (listId: string): Promise<ListAssigneePerson[] | null> =>
  webListsClient.listListAssignees(listId).then(
    (page) => page.users,
    () => null,
  );
