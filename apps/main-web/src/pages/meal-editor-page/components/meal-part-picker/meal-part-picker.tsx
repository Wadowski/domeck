// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMealPartSearch } from "../../../../food/use-meal-part-search.js";
import type { MealPartPickerProps } from "../../types.js";
import { MealPartResults } from "./components/meal-part-results/meal-part-results.js";

export const MealPartPicker = ({ excludedMealIds, onAdd }: MealPartPickerProps) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const search = useMealPartSearch({ query, excludedMealIds });

  return (
    <>
      <TextField
        type="search"
        label={<Text variant="label" textId="food.mealEditor.searchParts" />}
        hideLabel
        placeholder={t("food.mealEditor.searchParts")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        data-testid="meal-editor-part-search"
      />
      {query.trim() === "" ? null : <MealPartResults search={search} onAdd={onAdd} />}
    </>
  );
};
