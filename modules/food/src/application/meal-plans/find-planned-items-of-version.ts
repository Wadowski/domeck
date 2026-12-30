// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withPlannedMealVersionRefresh } from "@domeck/db";
import type { ModuleDatabase } from "@domeck/db";
import { findPlannedItemRefs } from "../../infrastructure/meal-plans/find-planned-item-refs.js";
import type { PlannedMealItemRef } from "../../types.js";

export const findPlannedItemsOfVersion = (
  db: ModuleDatabase,
  mealVersionId: string,
): Promise<PlannedMealItemRef[]> =>
  db.$transaction(async (tx) => {
    await withPlannedMealVersionRefresh(tx, mealVersionId);
    return findPlannedItemRefs(tx, mealVersionId);
  });
