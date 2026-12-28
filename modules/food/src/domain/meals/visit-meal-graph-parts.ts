// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphNode } from "../../types.js";

export const visitMealGraphParts = <Node extends MealGraphNode>(
  node: Node,
  nodesByMealId: ReadonlyMap<string, Node>,
  visited: Set<string>,
  ordered: Node[],
): void => {
  for (const part of node.parts) {
    if (!visited.has(part.partMealId)) {
      visited.add(part.partMealId);
      const child = nodesByMealId.get(part.partMealId);
      if (child === undefined) {
        throw new Error("A part of the meal graph is missing from the loaded nodes.");
      }
      visitMealGraphParts(child, nodesByMealId, visited, ordered);
      ordered.push(child);
    }
  }
};
