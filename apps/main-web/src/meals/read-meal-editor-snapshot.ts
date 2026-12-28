// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealEditorSnapshotSchema } from "./meal-editor-snapshot-schema.js";
import type { MealEditorSnapshot } from "./types.js";

export const readMealEditorSnapshot = (state: unknown): MealEditorSnapshot | undefined => {
  const parsed = mealEditorSnapshotSchema.safeParse(state);
  if (!parsed.success) {
    return undefined;
  }
  const { mealId, draft, owned, baseVersion, savedTitle } = parsed.data.mealEditorSnapshot;
  return { mealId, draft, owned, baseVersion, savedTitle };
};
