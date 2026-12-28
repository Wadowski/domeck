// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_NODE_INCLUDE } from "../../constants.js";
import { orderMealGraph } from "../../domain/meals/order-meal-graph.js";
import type { MealGraphEntry, MealGraphRow } from "../../types.js";
import { findPartMealNodes } from "./find-part-meal-nodes.js";

export const loadMealGraph = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionId: string,
): Promise<MealGraphEntry<MealGraphRow>[]> => {
  const root = await db.foodMealVersion.findUniqueOrThrow({
    where: { id: mealVersionId },
    include: MEAL_NODE_INCLUDE,
  });
  const nodesByMealId = new Map<string, MealGraphRow>();
  let frontier = [...new Set(root.parts.map((part) => part.partMealId))];
  while (frontier.length > 0) {
    const nodes = await findPartMealNodes(db, frontier);
    for (const node of nodes) {
      nodesByMealId.set(node.mealId, node);
    }
    frontier = [
      ...new Set(nodes.flatMap((node) => node.parts.map((part) => part.partMealId))),
    ].filter((mealId) => !nodesByMealId.has(mealId));
  }
  return orderMealGraph(root, nodesByMealId);
};
