// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItem, LinkedItemsMode } from "../../types.js";

export type LinkedItemListProps = {
  readonly items: readonly LinkedItem[];
  readonly mode: LinkedItemsMode;
  readonly labelledBy?: string;
  readonly onRemoveRequest?: (id: string) => void;
};
