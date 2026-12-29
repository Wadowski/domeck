// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const settingsShellStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
  gap: tokens.space[4],
  minWidth: 0,
};

export const settingsShellContentStyle: CSSProperties = {
  flex: "0 1 40rem",
  minWidth: 0,
};

export const settingsShellStackedStyle: CSSProperties = {
  flex: "1 1 auto",
  minWidth: 0,
};

export const settingsNavStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  flex: "0 0 11rem",
  minWidth: 0,
};

export const settingsNavHeadingStyle: CSSProperties = {
  paddingBottom: tokens.space[2],
};

export const settingsNavLinkStyle = (isActive: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  minHeight: "44px",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-md"),
  background: isActive ? cssVar("color-accent-soft") : "transparent",
  color: isActive ? cssVar("color-accent") : cssVar("color-muted"),
  textDecoration: "none",
});

export const settingsNavFooterStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  justifyItems: "center",
  paddingTop: tokens.space[3],
};
