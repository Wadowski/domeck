// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";

export const findIncludingMealIds = async (
  db: ModuleDatabase | ModuleTransaction,
  mealIds: readonly string[],
): Promise<Set<string>> => {
  const found = new Set(mealIds);
  let frontier = [...mealIds];
  while (frontier.length > 0) {
    const rows = await db.foodMeal.findMany({
      where: { currentVersion: { parts: { some: { partMealId: { in: frontier } } } } },
      select: { id: true },
    });
    frontier = rows.map((row) => row.id).filter((id) => !found.has(id));
    for (const id of frontier) {
      found.add(id);
    }
  }
  return found;
};
