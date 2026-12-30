// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@domeck/ui";
import type { CSSProperties } from "react";

export const safeLinkStyle: CSSProperties = {
  color: cssVar("color-primary"),
  textDecoration: "underline",
  overflowWrap: "anywhere",
};

export const unsafeLinkStyle: CSSProperties = {
  color: cssVar("color-fg"),
  overflowWrap: "anywhere",
};
