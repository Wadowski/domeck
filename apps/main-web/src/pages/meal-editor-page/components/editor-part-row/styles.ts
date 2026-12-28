// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const editorPartRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface-low"),
};

export const editorPartRowNarrowStyle: CSSProperties = {
  flexWrap: "wrap",
};

export const editorPartNameStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: "1 1 8rem",
  minWidth: 0,
  overflowWrap: "anywhere",
  fontWeight: cssVar("font-weight-semibold"),
};

export const editorPartServingsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  flexShrink: 0,
};

export const editorPartNarrowServingsStyle: CSSProperties = {
  order: 1,
  flexBasis: "100%",
};

export const editorPartServingsInputStyle: CSSProperties = {
  width: "64px",
};
