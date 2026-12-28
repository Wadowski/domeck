// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealVersionRef } from "../../types.js";
import { findIncludingMealIds } from "./find-including-meal-ids.js";

export const findVersionsIncludingMeals = async (
  db: ModuleDatabase | ModuleTransaction,
  mealIds: readonly string[],
): Promise<MealVersionRef[]> => {
  if (mealIds.length === 0) {
    return [];
  }
  const includingMealIds = await findIncludingMealIds(db, mealIds);
  return db.foodMealVersion.findMany({
    where: { parts: { some: { partMealId: { in: [...includingMealIds] } } } },
    select: { id: true, servings: true },
  });
};
