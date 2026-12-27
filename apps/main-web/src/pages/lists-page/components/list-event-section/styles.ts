// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listEventSectionStyle = (showsRows: boolean): CSSProperties => ({
  display: "grid",
  gap: tokens.space[2],
  minWidth: 0,
  padding: showsRows ? tokens.space[2] : `${tokens.space[8]} ${tokens.space[3]}`,
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-low"),
});

export const listEventMessageStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[1],
};

export const listEventLinksStyle: CSSProperties = {
  flex: "1 1 9rem",
  minWidth: 0,
};

export const listEventBarStyle = (showsRows: boolean): CSSProperties => ({
  ...listEventSectionStyle(showsRows),
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
});
