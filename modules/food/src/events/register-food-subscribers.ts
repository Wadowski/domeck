// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodSubscriberContext } from "../types.js";
import { registerFamilyMemberSubscribers } from "./family-members/register-family-member-subscribers.js";
import { registerNutritionSubscribers } from "./nutrition/register-nutrition-subscribers.js";
import { registerPlannedMealRefreshSubscriber } from "./meal-plans/register-planned-meal-refresh-subscriber.js";

export const registerFoodSubscribers = (context: FoodSubscriberContext): void => {
  registerNutritionSubscribers(context);
  registerFamilyMemberSubscribers(context);
  registerPlannedMealRefreshSubscriber(context);
};
