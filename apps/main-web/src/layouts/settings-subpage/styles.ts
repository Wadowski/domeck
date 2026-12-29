// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const settingsSubpageStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
};

export const settingsBackLinkStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  justifySelf: "start",
  minHeight: "44px",
  color: cssVar("color-accent"),
  textDecoration: "none",
};

export const settingsSubpageHeadingStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const settingsSubpageContentStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
};
