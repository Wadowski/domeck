// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@domeck/ui";
import type { CSSProperties } from "react";

export const weekHeadCellStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[1],
  paddingBlock: tokens.space[1],
};
