// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const archivedMealBadgeStyle: CSSProperties = {
  alignSelf: "flex-start",
  display: "inline-flex",
  alignItems: "center",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-muted"),
};
