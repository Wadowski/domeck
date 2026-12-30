// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@domeck/ui";
import type { CSSProperties } from "react";

export const deleteConfirmTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  padding: `${tokens.space[5]} ${tokens.space[5]} 0`,
};
