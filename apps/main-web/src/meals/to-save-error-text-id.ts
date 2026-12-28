// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { MealSaveErrorTextId } from "./types.js";

export const toSaveErrorTextId = (error: unknown): MealSaveErrorTextId => {
  if (!(error instanceof ApiError)) {
    return "food.mealEditor.saveFailed";
  }
  if (error.code === "MEAL_PART_CYCLE") {
    return "food.mealEditor.partCycle";
  }
  if (error.code === "MEAL_PART_ARCHIVED") {
    return "food.mealEditor.partArchived";
  }
  return "food.mealEditor.saveFailed";
};
