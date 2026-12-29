// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { mealTitleSchema } from "./food-meal-schemas.js";
import { uuidSchema } from "./uuid-schema.js";

export const mealLinkableKind = {
  type: "meal",
  endSchema: z.object({
    type: z.literal("meal"),
    id: uuidSchema,
    title: mealTitleSchema,
  }),
  linksWith: ["calendar-event", "file", "list", "meal", "note"],
} as const;
