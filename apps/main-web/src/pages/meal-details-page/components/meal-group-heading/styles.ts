// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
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

export const mealGroupLinkStyle: CSSProperties = {
  textDecoration: "none",
};

export const mealGroupArchivedStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: "999px",
  background: "var(--shigh)",
  color: "var(--muted)",
};
