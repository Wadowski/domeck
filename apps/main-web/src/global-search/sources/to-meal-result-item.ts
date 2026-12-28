// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealSearchHit, SearchResultItem } from "../types.js";

export const toMealResultItem = (meal: MealSearchHit): SearchResultItem => ({
  sourceId: "meals",
  key: `meals:${meal.id}`,
  title: meal.currentVersion.title,
  subtitle: null,
  iconKind: "meal",
  target: { kind: "meal", mealId: meal.id },
});
