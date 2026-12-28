// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealGraphNode } from "../../types.js";
import { orderMealGraph } from "./order-meal-graph.js";

const buildNode = (
  mealId: string,
  servings: number,
  parts: readonly { partMealId: string; servings: number }[] = [],
): MealGraphNode => ({ mealId, servings, parts });

const toNodesByMealId = (nodes: readonly MealGraphNode[]): Map<string, MealGraphNode> =>
  new Map(nodes.map((node) => [node.mealId, node]));

const summarize = (entries: ReturnType<typeof orderMealGraph>) =>
  entries.map((entry) => ({ mealId: entry.node.mealId, factor: entry.factor, own: entry.own }));

describe("orderMealGraph", () => {
  it("lists parts depth first in listed order, each after its own parts, and the root last", () => {
    const root = buildNode("root", 1, [
      { partMealId: "x", servings: 1 },
      { partMealId: "y", servings: 1 },
    ]);
    const nodes = toNodesByMealId([
      buildNode("x", 1, [{ partMealId: "z", servings: 1 }]),
      buildNode("y", 1),
      buildNode("z", 1),
    ]);

    expect(summarize(orderMealGraph(root, nodes))).toEqual([
      { mealId: "z", factor: 1, own: false },
      { mealId: "x", factor: 1, own: false },
      { mealId: "y", factor: 1, own: false },
      { mealId: "root", factor: 1, own: true },
    ]);
  });

  it("places a meal reached twice at its first position and sums its factor over all paths", () => {
    const root = buildNode("root", 1, [
      { partMealId: "x", servings: 2 },
      { partMealId: "y", servings: 1 },
    ]);
    const nodes = toNodesByMealId([
      buildNode("x", 2, [{ partMealId: "z", servings: 3 }]),
      buildNode("y", 1, [{ partMealId: "z", servings: 1 }]),
      buildNode("z", 1),
    ]);

    expect(summarize(orderMealGraph(root, nodes))).toEqual([
      { mealId: "z", factor: 4, own: false },
      { mealId: "x", factor: 1, own: false },
      { mealId: "y", factor: 1, own: false },
      { mealId: "root", factor: 1, own: true },
    ]);
  });

  it("scales a part by its servings relative to the part's own servings", () => {
    const root = buildNode("root", 1, [{ partMealId: "sauce", servings: 3 }]);
    const nodes = toNodesByMealId([buildNode("sauce", 2)]);

    expect(summarize(orderMealGraph(root, nodes))).toEqual([
      { mealId: "sauce", factor: 1.5, own: false },
      { mealId: "root", factor: 1, own: true },
    ]);
  });

  it("orders a chain of twenty levels from the deepest part up to the root", () => {
    const levels = Array.from({ length: 20 }, (_, index) => index + 1);
    const root = buildNode("level-0", 1, [{ partMealId: "level-1", servings: 1 }]);
    const nodes = toNodesByMealId(
      levels.map((level) =>
        buildNode(
          `level-${level}`,
          1,
          level === 20 ? [] : [{ partMealId: `level-${level + 1}`, servings: 1 }],
        ),
      ),
    );

    const entries = orderMealGraph(root, nodes);

    expect(entries.map((entry) => entry.node.mealId)).toEqual([
      ...levels
        .slice()
        .reverse()
        .map((level) => `level-${level}`),
      "level-0",
    ]);
    expect(entries.every((entry) => entry.factor === 1)).toBe(true);
  });

  it("keeps the root separate when its own meal also appears as a part", () => {
    const root = buildNode("a", 1, [{ partMealId: "b", servings: 1 }]);
    const nodes = toNodesByMealId([
      buildNode("b", 1, [{ partMealId: "a", servings: 1 }]),
      buildNode("a", 1),
    ]);

    expect(summarize(orderMealGraph(root, nodes))).toEqual([
      { mealId: "a", factor: 1, own: false },
      { mealId: "b", factor: 1, own: false },
      { mealId: "a", factor: 1, own: true },
    ]);
  });

  it("returns only the root for a meal without parts", () => {
    const root = buildNode("solo", 2);

    expect(summarize(orderMealGraph(root, new Map()))).toEqual([
      { mealId: "solo", factor: 1, own: true },
    ]);
  });
});
