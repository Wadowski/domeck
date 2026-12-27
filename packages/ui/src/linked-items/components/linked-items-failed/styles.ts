// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";

export const linkedItemsFailedStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  padding: `0 ${tokens.space[1]}`,
};

export const linkedItemsRetryStyle: CSSProperties = {
  color: cssVar("color-primary"),
  fontWeight: cssVar("font-weight-semibold"),
};
