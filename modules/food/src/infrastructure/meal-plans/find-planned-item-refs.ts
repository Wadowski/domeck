// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { PlannedMealItemRef } from "../../types.js";

export const findPlannedItemRefs = (
  tx: ModuleTransaction,
  mealVersionId: string,
): Promise<PlannedMealItemRef[]> =>
  tx.foodMealPlanItem.findMany({
    where: { mealVersionId, status: "planned" },
    select: { id: true, familyId: true, userId: true },
  });
