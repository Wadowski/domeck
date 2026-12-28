// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import type { NewIngredientRouteState } from "./types.js";

export const newIngredientRouteStateSchema = z.object({
  ingredientName: z.string().max(100),
  returnsToMealEditor: z.boolean(),
}) satisfies z.ZodType<NewIngredientRouteState>;
