// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPartValues } from "./types.js";

export const toMealPartInput = ({ mealId, servings }: MealPartValues) => ({ mealId, servings });
