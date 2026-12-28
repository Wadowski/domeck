// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDetailGroup, MealDetailStep } from "../../../../meals/types.js";

export type MealStepsCardProps = {
  readonly steps: readonly MealDetailStep[];
  readonly groups?: readonly MealDetailGroup[];
};
