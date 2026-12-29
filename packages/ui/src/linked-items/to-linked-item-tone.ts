// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItemTone, LinkedItemType } from "./types.js";

export const toLinkedItemTone = (
  entityType: LinkedItemType,
  isFolder: boolean | undefined,
): LinkedItemTone => {
  if (entityType === "calendar-event") {
    return "event";
  }
  if (entityType === "note") {
    return "note";
  }
  if (entityType === "list") {
    return "list";
  }
  if (entityType === "meal") {
    return "meal";
  }
  return isFolder === true ? "folder" : "file";
};
