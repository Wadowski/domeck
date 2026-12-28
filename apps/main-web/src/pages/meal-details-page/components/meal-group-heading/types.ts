// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDetailGroup } from "../../../../meals/types.js";

export type MealGroupHeadingProps = {
  readonly id: string;
  readonly group: MealDetailGroup;
};
