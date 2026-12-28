// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealPartCandidates } from "./to-meal-part-candidates.js";
import type { FoodMealSearchResult } from "./types.js";

const meal = (id: string, title: string, archivedAt: string | null = null) =>
  ({
    id,
    archivedAt,
    currentVersion: { title, servings: 4 },
  }) as unknown as FoodMealSearchResult;

describe("toMealPartCandidates", () => {
  it("maps each meal to its id, current title and servings", () => {
    expect(toMealPartCandidates([meal("a", "Bean chili")], [])).toEqual([
      { mealId: "a", title: "Bean chili", servings: 4 },
    ]);
  });

  it("drops the edited meal and the meals already added", () => {
    const candidates = toMealPartCandidates([meal("a", "Bean chili"), meal("b", "Rice")], ["b"]);

    expect(candidates.map((candidate) => candidate.mealId)).toEqual(["a"]);
  });

  it("drops archived meals, which cannot be newly added", () => {
    const candidates = toMealPartCandidates([meal("a", "Old soup", "2026-01-01T00:00:00Z")], []);

    expect(candidates).toEqual([]);
  });
});
