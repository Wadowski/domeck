// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@domeck/ui";
import type { CSSProperties } from "react";

export const fileGridStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[6],
  minWidth: 0,
};
