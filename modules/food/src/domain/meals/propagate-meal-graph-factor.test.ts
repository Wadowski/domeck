// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { MAX_MEAL_GRAPH_FACTOR } from "../../constants.js";
import type { MealGraphNode } from "../../types.js";
import { propagateMealGraphFactor } from "./propagate-meal-graph-factor.js";

const node = (mealId: string, servings: number, partMealId?: string): MealGraphNode => ({
  mealId,
  servings,
  parts: partMealId === undefined ? [] : [{ partMealId, servings: 1000 }],
});

describe("propagateMealGraphFactor", () => {
  it("multiplies the parent factor by servings over the child's servings", () => {
    const factors = new Map<string, number>();
    const child = node("child", 2);
    const parent: MealGraphNode = {
      mealId: "parent",
      servings: 1,
      parts: [{ partMealId: "child", servings: 3 }],
    };

    propagateMealGraphFactor(parent, 2, new Map([["child", child]]), factors);

    expect(factors.get("child")).toBe(3);
  });

  it("keeps the factor finite for a chain of 1000-serving parts", () => {
    const depth = 60;
    const nodes = new Map<string, MealGraphNode>();
    for (let level = 0; level < depth; level += 1) {
      nodes.set(`m${level}`, node(`m${level}`, 1, `m${level + 1}`));
    }
    nodes.set(`m${depth}`, node(`m${depth}`, 1));
    const factors = new Map<string, number>();

    let factor = 1;
    for (let level = 0; level < depth; level += 1) {
      const current = nodes.get(`m${level}`);
      if (current === undefined) {
        throw new Error("missing node");
      }
      propagateMealGraphFactor(current, factor, nodes, factors);
      factor = factors.get(`m${level + 1}`) ?? 0;
    }

    expect(Number.isFinite(factor)).toBe(true);
    expect(factor).toBe(MAX_MEAL_GRAPH_FACTOR);
  });
});
