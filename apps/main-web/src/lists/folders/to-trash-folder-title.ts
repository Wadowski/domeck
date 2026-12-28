// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TFunction } from "i18next";
import type { FamilySummary } from "../../types.js";
import type { ListFolder } from "../types.js";

export const toTrashFolderTitle = (
  folder: ListFolder,
  families: readonly FamilySummary[],
  t: TFunction,
): string => {
  const family = families.find((item) => item.id === folder.ownerFamilyId);
  if (folder.ownerFamilyId === null || family === undefined) {
    return folder.name;
  }
  return t("lists.folders.trash.familyFolder", { name: folder.name, family: family.name });
};
