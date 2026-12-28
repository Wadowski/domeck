// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { plannerAddStateSchema } from "./planner-add-state-schema.js";
import type { PlannerAddState } from "./types.js";

export const readPlannerAddState = (state: unknown): PlannerAddState | undefined => {
  const parsed = plannerAddStateSchema.safeParse(state);
  if (!parsed.success) {
    return undefined;
  }
  const { pick, meal } = parsed.data;
  return { pick, meal: { ...meal, energy: undefined, minutes: undefined } };
};
