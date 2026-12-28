// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { MEAL_TITLE_MAX_LENGTH } from "./constants.js";
import { plannerMealPickSchema } from "./planner-meal-pick-schema.js";
import type { NewMealState } from "./types.js";

export const newMealStateSchema = z.object({
  title: z.string().max(MEAL_TITLE_MAX_LENGTH),
  pick: plannerMealPickSchema,
}) satisfies z.ZodType<NewMealState>;
