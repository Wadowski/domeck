// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTIFICATION_FILTER_OPTIONS } from "./constants.js";
import type { NotificationFilterOption } from "./types.js";

export const toFilterOption = (value: string): NotificationFilterOption =>
  NOTIFICATION_FILTER_OPTIONS.find((definition) => definition.id === value)?.id ?? "all";
