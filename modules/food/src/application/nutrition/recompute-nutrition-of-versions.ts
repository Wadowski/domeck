// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

export const recomputeNutritionOfVersions = async (
  tx: ModuleTransaction,
  versions: readonly { readonly id: string; readonly servings: number }[],
): Promise<void> => {
  for (const version of versions) {
    await computeVersionNutrition(tx, version.id, version.servings);
  }
};
