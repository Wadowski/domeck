// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { z } from "zod";

export const refineMealContent = (
  content: { ingredients: unknown[]; parts: { mealId: string }[] },
  context: z.RefinementCtx,
) => {
  if (content.ingredients.length + content.parts.length === 0) {
    context.addIssue({
      code: "custom",
      path: ["ingredients"],
      message: "A meal needs at least one ingredient or part.",
    });
  }
  if (new Set(content.parts.map((part) => part.mealId)).size !== content.parts.length) {
    context.addIssue({
      code: "custom",
      path: ["parts"],
      message: "A meal can be a part only once.",
    });
  }
};
