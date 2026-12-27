// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const toolbarStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const toolbarRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  flexWrap: "wrap",
};

export const totalsNoteStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
