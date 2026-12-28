// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MAX_STEPS_PER_VERSION, type MealPlanItemPrepStep } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { toMealPlanPrepSteps } from "../../infrastructure/meal-plans/to-meal-plan-prep-steps.js";
import { loadMealGraph } from "../../infrastructure/meals/load-meal-graph.js";

export const loadPlannedPrepSteps = async (
  tx: ModuleTransaction,
  mealVersionId: string,
): Promise<MealPlanItemPrepStep[]> => {
  const entries = await loadMealGraph(tx, mealVersionId);
  const steps = entries
    .flatMap((entry) => entry.node.steps)
    .map((step, index) => ({ ...step, sortOrder: index }));
  return toMealPlanPrepSteps(steps).slice(0, MAX_STEPS_PER_VERSION);
};
