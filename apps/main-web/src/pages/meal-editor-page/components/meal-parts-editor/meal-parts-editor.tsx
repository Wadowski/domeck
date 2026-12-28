// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Text } from "@offgrid/ui";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import type { MealPartsEditorProps } from "../../types.js";
import { EditorPartRow } from "../editor-part-row/editor-part-row.js";
import { MealPartPicker } from "../meal-part-picker/meal-part-picker.js";
import { editorPartRowsStyle } from "./styles.js";

export const MealPartsEditor = ({
  editMealId,
  draft,
  owned,
  onAdd,
  onRemove,
  onServingsChange,
}: MealPartsEditorProps) => {
  const addedMealIds = draft.parts.map((part) => part.mealId);
  const excludedMealIds = editMealId === undefined ? addedMealIds : [editMealId, ...addedMealIds];

  return (
    <Card variant="outlined" labelledBy="meal-editor-parts-heading">
      <MealCardHeading id="meal-editor-parts-heading" textId="food.mealEditor.parts" />
      {draft.parts.length === 0 ? (
        <Text variant="caption" textId="food.mealEditor.noParts" />
      ) : (
        <ul style={editorPartRowsStyle}>
          {draft.parts.map((part, index) => (
            <EditorPartRow
              key={part.mealId}
              index={index}
              part={part}
              owned={owned}
              onServingsChange={(servings) => onServingsChange(index, servings)}
              onRemove={() => onRemove(index)}
            />
          ))}
        </ul>
      )}
      {owned ? <MealPartPicker excludedMealIds={excludedMealIds} onAdd={onAdd} /> : null}
    </Card>
  );
};
