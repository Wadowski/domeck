// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItem, LinkedItemsMode } from "../../types.js";

export type LinkedItemRowProps = {
  readonly item: LinkedItem;
  readonly mode: LinkedItemsMode;
  readonly onRemoveRequest?: (id: string) => void;
};
