// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListsView } from "../to-lists-view.js";

export const toSelectedFolderId = (view: string): string | null => {
  const listsView = toListsView(view);
  return listsView?.kind === "folder" ? listsView.id : null;
};
