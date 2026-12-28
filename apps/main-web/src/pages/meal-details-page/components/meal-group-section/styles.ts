// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealGroupSectionStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  minWidth: 0,
};

export const mealGroupDividerStyle: CSSProperties = {
  height: "1px",
  background: cssVar("color-line"),
};
