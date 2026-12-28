// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_NODE_INCLUDE } from "../../constants.js";
import type { MealGraphRow } from "../../types.js";

export const findPartMealNodes = async (
  db: ModuleDatabase | ModuleTransaction,
  mealIds: readonly string[],
): Promise<MealGraphRow[]> => {
  const rows = await db.foodMeal.findMany({
    where: { id: { in: [...mealIds] } },
    select: { currentVersion: { include: MEAL_NODE_INCLUDE } },
  });
  return rows.map((row) => row.currentVersion);
};
