// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealGraphNode } from "../../types.js";
import { visitMealGraphParts } from "./visit-meal-graph-parts.js";

export const collectMealGraphNodes = <Node extends MealGraphNode>(
  root: Node,
  nodesByMealId: ReadonlyMap<string, Node>,
): Node[] => {
  const ordered: Node[] = [];
  visitMealGraphParts(root, nodesByMealId, new Set<string>(), ordered);
  return ordered;
};
