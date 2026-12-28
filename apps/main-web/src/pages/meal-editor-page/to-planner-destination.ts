// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { foodMealSchema } from "@offgrid/contracts";
import { PLANNER_PATH } from "../../food/constants.js";
import type { PlannerAddWireState, PlannerMealPick } from "../../food/types.js";
import type { EditorDestination } from "./types.js";

export const toPlannerDestination = (
  pick: PlannerMealPick,
  meal: ReturnType<typeof foodMealSchema.parse>,
): EditorDestination => ({
  to: `${PLANNER_PATH}?date=${pick.date}`,
  options: {
    replace: true,
    state: {
      pick,
      meal: {
        id: meal.id,
        title: meal.currentVersion.title,
        servings: meal.currentVersion.servings,
      },
    } satisfies PlannerAddWireState,
  },
});
