// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const folderContentsStyle: CSSProperties = {
  viewTransitionName: "og-view",
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
};

export const folderContentsListStyle: CSSProperties = {
  minWidth: 0,
  overflowX: "auto",
};

export const folderContentsCardStyle: CSSProperties = {
  ...folderContentsListStyle,
  padding: `0 ${tokens.space[2]}`,
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
};
