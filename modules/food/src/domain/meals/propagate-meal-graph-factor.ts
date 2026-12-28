// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphNode } from "../../types.js";

export const propagateMealGraphFactor = <Node extends MealGraphNode>(
  node: Node,
  factor: number,
  nodesByMealId: ReadonlyMap<string, Node>,
  factors: Map<string, number>,
): void => {
  for (const part of node.parts) {
    const child = nodesByMealId.get(part.partMealId);
    if (child === undefined) {
      throw new Error("A part of the meal graph is missing from the loaded nodes.");
    }
    const partFactor = (factor * part.servings) / child.servings;
    factors.set(part.partMealId, (factors.get(part.partMealId) ?? 0) + partFactor);
  }
};
