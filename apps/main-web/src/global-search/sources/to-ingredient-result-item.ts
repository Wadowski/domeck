// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientSearchHit, SearchResultItem } from "../types.js";

export const toIngredientResultItem = ({
  ingredient,
  categoryName,
}: IngredientSearchHit): SearchResultItem => ({
  sourceId: "ingredients",
  key: `ingredients:${ingredient.id}`,
  title: ingredient.name,
  subtitle: categoryName === null ? null : { kind: "text", value: categoryName },
  iconKind: "ingredient",
  target: { kind: "ingredient", ingredientId: ingredient.id },
});
