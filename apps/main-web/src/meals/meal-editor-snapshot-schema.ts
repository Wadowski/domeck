// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DISPLAY_UNITS, type DisplayUnitCode } from "@offgrid/units";
import { z } from "zod";

const unitCodeSchema = z.custom<DisplayUnitCode>((code) =>
  DISPLAY_UNITS.some((unit) => unit.code === code),
);

const stepPrepSchema = z.object({
  leadTimeHours: z.union([z.number(), z.nan()]),
  prepLabel: z.string(),
});

const draftIngredientSchema = z.object({
  ingredientId: z.string(),
  quantity: z.string(),
  unitCode: unitCodeSchema,
  storedUnit: z.enum(["g", "ml", "piece"]),
  optional: z.boolean(),
  loaded: z
    .object({
      quantity: z.string(),
      unitCode: unitCodeSchema,
      storedQuantity: z.number(),
    })
    .optional(),
});

const draftPartSchema = z.object({
  mealId: z.string(),
  title: z.string(),
  servings: z.string(),
  mealServings: z.number(),
  archived: z.boolean(),
});

const draftSchema = z.object({
  title: z.string(),
  description: z.string(),
  servings: z.string(),
  coverFileId: z.string().optional(),
  names: z.map(z.string(), z.string()),
  steps: z.array(
    z.object({
      instruction: z.string(),
      prep: stepPrepSchema.optional(),
    }),
  ),
  ingredients: z.array(draftIngredientSchema),
  parts: z.array(draftPartSchema),
});

export const mealEditorSnapshotSchema = z.object({
  mealEditorSnapshot: z.object({
    mealId: z.string().optional(),
    owned: z.boolean(),
    baseVersion: z.number().int().optional(),
    savedTitle: z.string().optional(),
    draft: draftSchema,
  }),
});
