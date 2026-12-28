// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealVersionPublishedV1 } from "@offgrid/contracts";
import { refreshPlannedMealsIncluding } from "../../application/meal-plans/refresh-planned-meals-including.js";
import type { FoodSubscriberContext } from "../../types.js";

export const registerPlannedMealRefreshSubscriber = (context: FoodSubscriberContext): void => {
  context.eventBus.subscribe({
    name: "food-planned-meals-from-meal-version-published",
    event: mealVersionPublishedV1,
    runAs: "food",
    handler: (event) => refreshPlannedMealsIncluding(context.db, event.payload.mealId),
  });
};
