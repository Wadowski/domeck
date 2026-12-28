// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { MealPlanActor, PlannedMealItemRef } from "../../types.js";
import { findFamilyRefreshActor } from "./find-family-refresh-actor.js";

export const findItemRefreshActor = async (
  db: ModuleDatabase,
  item: PlannedMealItemRef,
): Promise<MealPlanActor | null> => {
  if (item.familyId !== null) {
    return findFamilyRefreshActor(db, item.familyId);
  }
  return item.userId === null ? null : { userId: item.userId, familyId: null };
};
