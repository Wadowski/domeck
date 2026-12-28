// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDetailGroup } from "../../../../meals/types.js";

export const toStepGroupStarts = (groups: readonly MealDetailGroup[]): readonly number[] => {
  const starts: number[] = [];
  let next = 1;
  for (const group of groups) {
    starts.push(next);
    next += group.steps.length;
  }
  return starts;
};
