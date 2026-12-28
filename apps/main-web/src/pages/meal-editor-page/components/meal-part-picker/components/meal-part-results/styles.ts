// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const partResultsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const partResultRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minHeight: "2.75rem",
};

export const partResultMetaStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
};
