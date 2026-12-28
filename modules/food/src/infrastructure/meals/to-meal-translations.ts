// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_LOCALES } from "../../constants.js";
import type { MealTranslations, MealVersionRow } from "../../types.js";

export const toMealTranslations = (rows: MealVersionRow["translations"]): MealTranslations =>
  Object.fromEntries(
    FOOD_LOCALES.flatMap((locale) => {
      const row = rows.find((candidate) => candidate.locale === locale);
      return row === undefined
        ? []
        : [[locale, { title: row.title, description: row.description }]];
    }),
  );
