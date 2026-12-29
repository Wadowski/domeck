// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const settingsDeviceListStyle: CSSProperties = {
  display: "grid",
  margin: 0,
  padding: 0,
  listStyle: "none",
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  overflow: "hidden",
};

export const settingsDeviceRowStyle = (isFirst: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  padding: tokens.space[3],
  borderTop: isFirst ? "none" : `1px solid ${cssVar("color-surface-high")}`,
  minWidth: 0,
});

export const settingsDevicesStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  justifyItems: "stretch",
  minWidth: 0,
};

export const settingsDeviceMainStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  minWidth: 0,
};
