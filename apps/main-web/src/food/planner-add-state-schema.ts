// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { plannerMealPickSchema } from "./planner-meal-pick-schema.js";
import type { PlannerAddWireState } from "./types.js";

export const plannerAddStateSchema = z.object({
  pick: plannerMealPickSchema,
  meal: z.object({
    id: z.uuid(),
    title: z.string(),
    servings: z.number().int().positive(),
  }),
}) satisfies z.ZodType<PlannerAddWireState>;
