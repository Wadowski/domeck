// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const editorPartRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-line")}`,
};

export const editorPartNameStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: "1 1 8rem",
  minWidth: 0,
  overflowWrap: "anywhere",
  fontWeight: cssVar("font-weight-semibold"),
};

export const editorPartArchivedStyle: CSSProperties = {
  alignSelf: "flex-start",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-muted"),
};

export const editorPartServingsStyle: CSSProperties = {
  order: 1,
  flexBasis: "100%",
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};
