// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { newMealStateSchema } from "./new-meal-state-schema.js";
import type { NewMealState } from "./types.js";

export const readNewMealState = (state: unknown): NewMealState | undefined => {
  const parsed = newMealStateSchema.safeParse(state);
  return parsed.success ? parsed.data : undefined;
};
