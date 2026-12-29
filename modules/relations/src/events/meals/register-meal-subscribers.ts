// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealCreatedV1, mealVersionPublishedV1 } from "@offgrid/contracts";
import { MEAL_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { mealProjectionHandler } from "./meal-projection-handler.js";

export const registerMealSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: MEAL_SUBSCRIBER,
    events: [mealCreatedV1, mealVersionPublishedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => mealProjectionHandler(context.db, event),
  });
};
