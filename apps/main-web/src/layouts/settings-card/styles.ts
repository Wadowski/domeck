// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const settingsCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  padding: tokens.space[4],
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  minWidth: 0,
};

export const settingsActionStyle: CSSProperties = {
  display: "grid",
  justifyItems: "end",
  gap: tokens.space[2],
  minWidth: 0,
};
