// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { folderFamilyId } from "./to-folder-family-id.js";
import { toListsView } from "./to-lists-view.js";
import type { ListFolder, NewListDefaults } from "./types.js";

export const toNewListDefaults = (
  view: string,
  folders: readonly ListFolder[],
): NewListDefaults => {
  const current = toListsView(view);
  const folder =
    current?.kind === "folder" ? folders.find((item) => item.id === current.id) : undefined;
  return {
    listType: current?.kind === "shopping" ? "shopping" : "general",
    familyId: folderFamilyId(current, folder),
    folderId: folder?.id ?? null,
  };
};
