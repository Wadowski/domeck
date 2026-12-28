// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findVersionsIncludingMeal } from "../../infrastructure/meals/find-versions-including-meal.js";
import { findItemRefreshActor } from "./find-item-refresh-actor.js";
import { findPlannedItemsOfVersion } from "./find-planned-items-of-version.js";
import { refreshPlannedItem } from "./refresh-planned-item.js";

export const refreshPlannedMealsIncluding = async (
  db: ModuleDatabase,
  mealId: string,
): Promise<void> => {
  const versions = await findVersionsIncludingMeal(db, mealId);
  for (const version of versions) {
    for (const item of await findPlannedItemsOfVersion(db, version.id)) {
      const actor = await findItemRefreshActor(db, item);
      if (actor !== null) {
        await refreshPlannedItem(db, actor, item.id);
      }
    }
  }
};
