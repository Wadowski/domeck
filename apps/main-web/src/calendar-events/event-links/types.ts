// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedIdsByType } from "../../link-picker/types.js";
import type { EntityLinkItemsState } from "../../relations/types.js";

export type EventLinkItemsState = EntityLinkItemsState & {
  readonly linkedIdsByType: LinkedIdsByType;
};
