// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findIncludingMealIds } from "../../infrastructure/meals/find-including-meal-ids.js";
import { findPartMealSummaries } from "../../infrastructure/meals/find-part-meal-summaries.js";
import type { ResolvedMealPart, ResolveMealPartsInput } from "../../types.js";
import { MealPartArchivedError } from "../errors/meal-part-archived-error.js";
import { MealPartCycleError } from "../errors/meal-part-cycle-error.js";
import { MealPartUnknownError } from "../errors/meal-part-unknown-error.js";

export const resolveMealParts = async (
  tx: ModuleTransaction,
  input: ResolveMealPartsInput,
): Promise<ResolvedMealPart[]> => {
  const requestedIds = input.requested.map((part) => part.mealId);
  const summaries = new Map(
    (await findPartMealSummaries(tx, requestedIds)).map((row) => [row.id, row] as const),
  );
  const resolved = input.requested.map((part): ResolvedMealPart => {
    const summary = summaries.get(part.mealId);
    if (summary === undefined) {
      throw new MealPartUnknownError();
    }
    if (summary.archivedAt !== null && !input.carriedMealIds.has(part.mealId)) {
      throw new MealPartArchivedError();
    }
    return { mealId: part.mealId, servings: part.servings ?? summary.currentVersion.servings };
  });
  const includingMealIds = await findIncludingMealIds(tx, [input.mealId]);
  if (requestedIds.some((id) => includingMealIds.has(id))) {
    throw new MealPartCycleError();
  }
  return resolved;
};
