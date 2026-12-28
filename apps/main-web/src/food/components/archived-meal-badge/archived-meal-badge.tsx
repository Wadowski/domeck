// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { archivedMealBadgeStyle } from "./styles.js";

export const ArchivedMealBadge = () => (
  <span style={archivedMealBadgeStyle}>
    <Text variant="caption" textId="food.archivedBadge" />
  </span>
);
