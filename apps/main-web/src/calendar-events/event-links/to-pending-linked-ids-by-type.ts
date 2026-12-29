// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  LinkedIdsByType,
  LinkPickerPick,
  LinkPickerTargetType,
} from "../../link-picker/types.js";

export const toPendingLinkedIdsByType = (picks: readonly LinkPickerPick[]): LinkedIdsByType => {
  const idsOf = (targetType: LinkPickerTargetType): ReadonlySet<string> =>
    new Set(picks.filter((pick) => pick.targetType === targetType).map((pick) => pick.targetId));
  return {
    "calendar-event": idsOf("calendar-event"),
    file: idsOf("file"),
    list: idsOf("list"),
    meal: idsOf("meal"),
    note: idsOf("note"),
  };
};
