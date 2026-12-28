// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolder, ListsView } from "./types.js";

export const folderFamilyId = (
  view: ListsView | null,
  folder: ListFolder | undefined,
): string | null => {
  if (folder !== undefined) {
    return folder.ownerFamilyId;
  }
  return view?.kind === "family" ? view.id : null;
};
