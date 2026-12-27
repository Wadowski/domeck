// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteLinksSectionStyle: CSSProperties = {
  paddingTop: tokens.space[3],
  borderTop: `1px solid ${cssVar("color-line")}`,
};
