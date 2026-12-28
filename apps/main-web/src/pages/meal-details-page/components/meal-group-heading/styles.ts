// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealGroupHeadingStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  minWidth: 0,
};

export const mealGroupTitleRowStyle: CSSProperties = {
  margin: 0,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  font: "inherit",
};

export const mealGroupTitleTextStyle: CSSProperties = {
  fontFamily: cssVar("font-family-heading"),
  fontSize: "14px",
  lineHeight: "20px",
  fontWeight: cssVar("font-weight-semibold"),
};

export const mealGroupLinkStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  minHeight: "1.5rem",
  color: cssVar("color-accent"),
  textDecoration: "none",
};
