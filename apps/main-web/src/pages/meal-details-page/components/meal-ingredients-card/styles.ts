// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealIngredientsListStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const mealGroupsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
};
