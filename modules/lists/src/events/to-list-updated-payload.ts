// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListRecord } from "../types.js";

export const toListUpdatedPayload = (list: ListRecord) => {
  const hiddenAt = list.deletedAt ?? list.folderTrashedAt;
  return {
    listId: list.id,
    ownerUserId: list.ownerUserId,
    ownerFamilyId: list.ownerFamilyId,
    title: list.title,
    listType: list.listType,
    archived: list.archived,
    deletedAt: hiddenAt === null ? null : hiddenAt.toISOString(),
    version: list.version,
  };
};
