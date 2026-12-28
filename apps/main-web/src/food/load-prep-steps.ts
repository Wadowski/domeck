// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { getMealComposition, getMealVersion } from "./food-api.js";
import type { PrepStep } from "./types.js";

export const loadPrepSteps = async (
  mealId: string,
  versionNumber: number,
): Promise<readonly PrepStep[]> => {
  const version = await getMealVersion(mealId, versionNumber);
  if (version.parts.length === 0) {
    return version.steps;
  }
  const composition = await getMealComposition(mealId, versionNumber);
  return composition.groups.flatMap((group) => group.steps);
};
