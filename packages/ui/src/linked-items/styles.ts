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

export const linkedItemsHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  gap: tokens.space[2],
  padding: `0 ${tokens.space[1]}`,
  color: cssVar("color-muted"),
};

export const linkedItemsHeadingTextStyle: CSSProperties = {
  fontWeight: cssVar("font-weight-semibold"),
};

export const linkedItemsCountStyle: CSSProperties = {
  fontWeight: cssVar("font-weight-regular"),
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
