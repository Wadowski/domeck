// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { findIncludingMealIds } from "./find-including-meal-ids.js";

export const findVersionsIncludingMeal = async (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
): Promise<{ id: string; servings: number }[]> => {
  const includingMealIds = await findIncludingMealIds(db, [mealId]);
  return db.foodMealVersion.findMany({
    where: { parts: { some: { partMealId: { in: [...includingMealIds] } } } },
    select: { id: true, servings: true },
  });
};
