// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, TextField } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MissingIngredientPrompt } from "../../../../lists/missing-ingredient-prompt/missing-ingredient-prompt.js";
import { useIngredientSearch } from "../../../../food/use-ingredient-search.js";
import type { IngredientPickerProps } from "../../types.js";
import { ingredientResultsStyle } from "./styles.js";

export const IngredientPicker = ({ inputRef, onAdd, onCreate }: IngredientPickerProps) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const search = useIngredientSearch({ query, categoryCode: "" });
  const showsMissingPrompt =
    search.status === "ready" && query.trim() !== "" && search.ingredients.length === 0;

  return (
    <>
      <TextField
        ref={inputRef}
        type="search"
        label={<Text variant="label" textId="food.mealEditor.searchIngredients" />}
        hideLabel
        placeholder={t("food.mealEditor.searchIngredients")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        data-testid="meal-editor-ingredient-search"
      />
      <ul style={ingredientResultsStyle}>
        {search.ingredients.map((ingredient) => (
          <li key={ingredient.id}>
            <Button
              variant="secondary"
              size="small"
              onClick={() => onAdd(ingredient)}
              data-testid={`meal-editor-add-ingredient-${ingredient.id}`}
            >
              <Text variant="label" value={ingredient.name} />
            </Button>
          </li>
        ))}
      </ul>
      {showsMissingPrompt ? (
        <MissingIngredientPrompt onCreate={() => onCreate(query.trim())} />
      ) : null}
    </>
  );
};
