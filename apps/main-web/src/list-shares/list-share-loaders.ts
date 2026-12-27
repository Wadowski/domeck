// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";
import { notifyListsChanged } from "../lists/notify-lists-changed.js";
import type { ShareLoaders } from "../shares/types.js";

const notifyAfter = async <T>(change: Promise<T>): Promise<T> => {
  const result = await change;
  notifyListsChanged();
  return result;
};

export const LIST_SHARE_LOADERS: ShareLoaders = {
  listShares: (listId, familyId) => webListsClient.listListShares(listId, familyId),
  shareResource: (listId, userId, level, familyId) =>
    notifyAfter(
      webListsClient.shareList(listId, { sharedWithUserId: userId, accessType: level }, familyId),
    ),
  changeShare: (listId, userId, level, familyId) =>
    notifyAfter(webListsClient.updateListShare(listId, userId, { accessType: level }, familyId)),
  removeShare: (listId, userId, familyId) =>
    notifyAfter(webListsClient.removeListShare(listId, userId, familyId)),
};
