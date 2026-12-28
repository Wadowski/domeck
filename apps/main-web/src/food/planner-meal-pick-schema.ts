// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { PLANNER_FOOD_TYPES } from "./constants.js";
import type { PlannerMealPick } from "./types.js";

export const plannerMealPickSchema = z.object({
  date: z.iso.date(),
  foodType: z.enum(PLANNER_FOOD_TYPES),
  target: z.enum(["personal", "family"]),
}) satisfies z.ZodType<PlannerMealPick>;
