// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDifficulty, MealVersionRecord, MealVersionRow } from "../../types.js";
import { toMealImageRecord } from "./to-meal-image-record.js";
import { toMealPartRecord } from "./to-meal-part-record.js";
import { toMealStepRecord } from "./to-meal-step-record.js";
import { toMealTranslations } from "./to-meal-translations.js";

const isMealDifficulty = (value: string): value is MealDifficulty =>
  value === "easy" || value === "medium" || value === "hard";

const toDifficulty = (value: string | null): MealDifficulty | null => {
  if (value === null) {
    return null;
  }
  if (!isMealDifficulty(value)) {
    throw new Error("The stored meal difficulty is not a known difficulty.");
  }
  return value;
};

export const toMealVersionRecord = (row: MealVersionRow): MealVersionRecord => ({
  id: row.id,
  mealId: row.mealId,
  versionNumber: row.versionNumber,
  title: row.title,
  description: row.description,
  servings: row.servings,
  prepMinutes: row.prepMinutes,
  cookMinutes: row.cookMinutes,
  difficulty: toDifficulty(row.difficulty),
  coverFileId: row.coverFileId,
  ingredients: [...row.ingredients]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((line) => ({
      ingredientId: line.ingredientId,
      quantity: line.quantity.toNumber(),
      note: line.note,
      optional: line.optional,
    })),
  steps: [...row.steps]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(toMealStepRecord),
  images: [...row.images]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(toMealImageRecord),
  translations: toMealTranslations(row.translations),
  parts: [...row.parts]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(toMealPartRecord),
  createdAt: row.createdAt,
});
