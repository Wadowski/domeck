// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphNode } from "../../types.js";
import { propagateMealGraphFactor } from "./propagate-meal-graph-factor.js";

export const computeMealGraphFactors = <Node extends MealGraphNode>(
  root: Node,
  parentsFirst: readonly Node[],
): Map<string, number> => {
  const nodesByMealId = new Map(parentsFirst.map((node) => [node.mealId, node]));
  const factors = new Map<string, number>();
  propagateMealGraphFactor(root, 1, nodesByMealId, factors);
  for (const node of parentsFirst) {
    propagateMealGraphFactor(node, factors.get(node.mealId) ?? 0, nodesByMealId, factors);
  }
  return factors;
};
