// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@domeck/ui";
import type { CSSProperties } from "react";

export const sharedNoteReaderStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  padding: tokens.space[4],
  minWidth: 0,
  minHeight: 0,
  overflowY: "auto",
};
