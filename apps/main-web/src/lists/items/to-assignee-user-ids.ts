// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "./types.js";

export const toAssigneeUserIds = (items: readonly ListItem[]): string[] =>
  items.flatMap((item) => (item.assigneeUserId === null ? [] : [item.assigneeUserId]));
