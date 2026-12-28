// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const assigneeStatusStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: 0,
};

export const desktopAssigneeStatusStyle: CSSProperties = {
  ...assigneeStatusStyle,
  maxWidth: "10rem",
};

export const phoneAssigneeStatusStyle: CSSProperties = {
  ...assigneeStatusStyle,
  maxWidth: "8rem",
};

export const assigneeStatusVisibleStyle: CSSProperties = {
  ...assigneeStatusStyle,
  flex: "0 1 auto",
};

export const assigneeStatusNameStyle: CSSProperties = {
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};
