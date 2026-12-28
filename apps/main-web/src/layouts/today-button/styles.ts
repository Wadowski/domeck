// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const todayLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "1.5rem",
  whiteSpace: "nowrap",
};

export const todayTouchLabelStyle: CSSProperties = {
  paddingInline: tokens.space[2],
  whiteSpace: "nowrap",
};
