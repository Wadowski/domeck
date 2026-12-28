// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toSaveErrorTextId } from "./to-save-error-text-id.js";

describe("toSaveErrorTextId", () => {
  it("explains a part that would include the meal itself", () => {
    expect(toSaveErrorTextId(new ApiError(409, "MEAL_PART_CYCLE", "x"))).toBe(
      "food.mealEditor.partCycle",
    );
  });

  it("explains a part that is archived", () => {
    expect(toSaveErrorTextId(new ApiError(409, "MEAL_PART_ARCHIVED", "x"))).toBe(
      "food.mealEditor.partArchived",
    );
  });

  it("falls back to the generic save error for other API errors", () => {
    expect(toSaveErrorTextId(new ApiError(500, "INTERNAL", "x"))).toBe(
      "food.mealEditor.saveFailed",
    );
  });

  it("falls back to the generic save error for a network failure", () => {
    expect(toSaveErrorTextId(new Error("network"))).toBe("food.mealEditor.saveFailed");
  });
});
