// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";

export const linkedItemsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  minWidth: 0,
};

export const linkedItemsBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  minWidth: 0,
};

export const linkedItemsEmptyStyle: CSSProperties = {
  padding: `0 ${tokens.space[1]}`,
  color: cssVar("color-muted"),
};

export const linkedItemsAddStyle: CSSProperties = {
  alignSelf: "flex-start",
};
