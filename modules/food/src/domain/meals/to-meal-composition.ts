// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  FoodLocale,
  MealCompositionGroup,
  MealGraphEntry,
  MealGraphRow,
} from "../../types.js";
import { roundQuantity } from "./round-quantity.js";
import { titleIn } from "./title-in-locale.js";

export const toMealComposition = (
  entries: readonly MealGraphEntry<MealGraphRow>[],
  locale: FoodLocale,
): MealCompositionGroup[] =>
  entries.flatMap(({ node, factor, own }) => {
    const group: MealCompositionGroup = {
      mealId: node.mealId,
      title: titleIn(node, locale),
      own,
      ingredients: node.ingredients.map((line) => ({
        ingredientId: line.ingredientId,
        quantity: roundQuantity(line.quantity.toNumber() * factor),
        note: line.note,
        optional: line.optional,
      })),
      steps: node.steps.map((step) => ({
        instruction: step.instruction,
        durationMinutes: step.durationMinutes,
        prepLeadTimeMinutes: step.prepLeadTimeMinutes,
        prepLabel: step.prepLabel,
      })),
    };
    return group.ingredients.length === 0 && group.steps.length === 0 ? [] : [group];
  });
