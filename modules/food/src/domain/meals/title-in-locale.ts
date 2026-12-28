// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodLocale, MealGraphRow } from "../../types.js";

export const titleIn = (node: MealGraphRow, locale: FoodLocale): string =>
  node.translations.find((translation) => translation.locale === locale)?.title ?? node.title;
