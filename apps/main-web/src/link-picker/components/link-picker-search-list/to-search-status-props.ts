// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerStatusProps } from "../../types.js";
import type { LinkSearchState, LinkPickerSearchTextIds } from "./types.js";

export const toSearchStatusProps = (
  search: LinkSearchState,
  rowCount: number,
  searching: boolean,
  textIds: LinkPickerSearchTextIds,
): LinkPickerStatusProps | null => {
  if (search.status === "failed") {
    return { kind: "failed", textId: textIds.loadFailed, onRetry: search.retry };
  }
  if (search.status === "loading") {
    return { kind: "loading" };
  }
  if (rowCount > 0) {
    return null;
  }
  return searching
    ? { kind: "message", textId: textIds.emptySearch, testId: "link-picker-empty-search" }
    : { kind: "message", textId: textIds.empty, testId: "link-picker-empty" };
};
