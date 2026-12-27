// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const linkActionIconColor = cssVar("color-primary");

export const linkActionTextStyle: CSSProperties = {
  color: linkActionIconColor,
  fontWeight: cssVar("font-weight-semibold"),
};
