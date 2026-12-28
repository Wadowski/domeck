// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealVersionRef } from "../../types.js";
import { findVersionsIncludingMeals } from "./find-versions-including-meals.js";

export const findVersionsIncludingMeal = (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
): Promise<MealVersionRef[]> => findVersionsIncludingMeals(db, [mealId]);
