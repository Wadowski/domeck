// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ingredientPath } from "../../food/ingredient-path.js";
import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openIngredientResult = (
  item: SearchResultItem,
  navigation: SearchNavigation,
): void => {
  const { target } = item;
  if (target.kind === "ingredient") {
    navigation.navigateTo(ingredientPath(target.ingredientId));
  }
};
