// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@domeck/ui";
import type { CSSProperties } from "react";

export const taskLabelStyle: CSSProperties = {
  color: cssVar("color-fg"),
};

export const taskLabelCheckedStyle: CSSProperties = {
  color: cssVar("color-muted"),
  textDecoration: "line-through",
};
