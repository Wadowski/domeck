// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PLANNER_PATH } from "../../food/constants.js";
import type { NewMealState } from "../../food/types.js";

export const toBackTo = (mealId: string | undefined, newMeal: NewMealState | undefined): string => {
  if (newMeal !== undefined) {
    return `${PLANNER_PATH}?date=${newMeal.pick.date}`;
  }
  return mealId === undefined ? PLANNER_PATH : `/meals/${mealId}`;
};
