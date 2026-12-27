// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";

export const linkedItemRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  padding: `0 ${tokens.space[1]}`,
  borderRadius: cssVar("radius-sm"),
  color: cssVar("color-fg"),
  minWidth: 0,
};

export const linkedItemMainStyle = (isActivatable: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  alignSelf: "stretch",
  gap: tokens.space[2],
  flex: 1,
  minWidth: 0,
  borderRadius: cssVar("radius-sm"),
  cursor: isActivatable ? "pointer" : "default",
});

const linkedItemEllipsisStyle: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  minWidth: 0,
};

export const linkedItemTitleStyle: CSSProperties = {
  ...linkedItemEllipsisStyle,
  flex: 1,
};

export const linkedItemSubtitleStyle: CSSProperties = {
  ...linkedItemEllipsisStyle,
  color: cssVar("color-muted"),
};
