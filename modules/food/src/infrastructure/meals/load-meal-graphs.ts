// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_NODE_INCLUDE } from "../../constants.js";
import { orderMealGraph } from "../../domain/meals/order-meal-graph.js";
import type { MealGraphEntry, MealGraphRow } from "../../types.js";
import { findPartMealNodes } from "./find-part-meal-nodes.js";

export const loadMealGraphs = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionIds: readonly string[],
): Promise<Map<string, MealGraphEntry<MealGraphRow>[]>> => {
  const roots = await db.foodMealVersion.findMany({
    where: { id: { in: [...mealVersionIds] } },
    include: MEAL_NODE_INCLUDE,
  });
  const nodesByMealId = new Map<string, MealGraphRow>();
  let frontier = [...new Set(roots.flatMap((root) => root.parts.map((part) => part.partMealId)))];
  while (frontier.length > 0) {
    const nodes = await findPartMealNodes(db, frontier);
    for (const node of nodes) {
      nodesByMealId.set(node.mealId, node);
    }
    frontier = [
      ...new Set(nodes.flatMap((node) => node.parts.map((part) => part.partMealId))),
    ].filter((mealId) => !nodesByMealId.has(mealId));
  }
  return new Map(roots.map((root) => [root.id, orderMealGraph(root, nodesByMealId)]));
};
