// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LINKED_ITEM_TYPE_ORDER } from "../constants.js";
import type { LinkedItem } from "./types.js";

export const sortLinkedItems = (items: readonly LinkedItem[]): LinkedItem[] =>
  [...items].sort(
    (left, right) =>
      LINKED_ITEM_TYPE_ORDER.indexOf(left.entityType) -
      LINKED_ITEM_TYPE_ORDER.indexOf(right.entityType),
  );
