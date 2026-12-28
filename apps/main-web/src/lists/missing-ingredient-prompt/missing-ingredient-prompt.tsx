// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { missingIngredientPromptStyle } from "./styles.js";
import type { MissingIngredientPromptProps } from "./types.js";

export const MissingIngredientPrompt = ({ onCreate }: MissingIngredientPromptProps) => (
  <div style={missingIngredientPromptStyle}>
    <Text variant="body" role="status" textId="food.ingredients.list.noMatch" />
    <Button variant="ghost" size="small" data-testid="missing-ingredient-create" onClick={onCreate}>
      <Text variant="link" textId="food.ingredients.list.createMissing" />
    </Button>
  </div>
);
