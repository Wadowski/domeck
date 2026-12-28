// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealPartSummaryRow } from "../../types.js";

export const findPartMealSummaries = (
  db: ModuleDatabase | ModuleTransaction,
  mealIds: readonly string[],
): Promise<MealPartSummaryRow[]> =>
  db.foodMeal.findMany({
    where: { id: { in: [...mealIds] } },
    select: { id: true, archivedAt: true, currentVersion: { select: { servings: true } } },
  });
