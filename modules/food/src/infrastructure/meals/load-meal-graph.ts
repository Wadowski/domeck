// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealGraphEntry, MealGraphRow } from "../../types.js";
import { loadMealGraphs } from "./load-meal-graphs.js";

export const loadMealGraph = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionId: string,
): Promise<MealGraphEntry<MealGraphRow>[]> => {
  const graphs = await loadMealGraphs(db, [mealVersionId]);
  const graph = graphs.get(mealVersionId);
  if (graph === undefined) {
    throw new Error("Meal version not found");
  }
  return graph;
};
