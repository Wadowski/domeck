// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphEntry, MealGraphNode } from "../../types.js";
import { collectMealGraphNodes } from "./collect-meal-graph-nodes.js";
import { computeMealGraphFactors } from "./compute-meal-graph-factors.js";

export const orderMealGraph = <Node extends MealGraphNode>(
  root: Node,
  nodesByMealId: ReadonlyMap<string, Node>,
): MealGraphEntry<Node>[] => {
  const partsFirst = collectMealGraphNodes(root, nodesByMealId);
  const factors = computeMealGraphFactors(root, [...partsFirst].reverse());
  return [
    ...partsFirst.map((node) => ({ node, factor: factors.get(node.mealId) ?? 0, own: false })),
    { node: root, factor: 1, own: true },
  ];
};
