// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MAX_MEAL_SERVINGS } from "@offgrid/contracts";
import { Button, MaterialIcon, Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import type { EditorPartRowProps } from "../../types.js";
import { ArchivedMealBadge } from "../../../../food/components/archived-meal-badge/archived-meal-badge.js";
import {
  editorPartNameStyle,
  editorPartNarrowServingsStyle,
  editorPartRowNarrowStyle,
  editorPartRowStyle,
  editorPartServingsInputStyle,
  editorPartServingsStyle,
} from "./styles.js";

export const EditorPartRow = ({
  index,
  part,
  owned,
  onServingsChange,
  onRemove,
}: EditorPartRowProps) => {
  const { t } = useTranslation();
  const narrow = useIsNarrow();

  return (
    <li
      style={narrow ? { ...editorPartRowStyle, ...editorPartRowNarrowStyle } : editorPartRowStyle}
      data-testid={`meal-editor-part-${index}`}
    >
      <div style={editorPartNameStyle}>
        <Text variant="body" element="span" value={part.title} />
        <Text
          variant="caption"
          textId="food.mealEditor.ofServings"
          values={{ count: part.mealServings }}
        />
        {part.archived ? <ArchivedMealBadge /> : null}
        {part.archived ? (
          <Text variant="caption" textId="food.mealEditor.archivedPartNote" />
        ) : null}
      </div>
      <div
        style={
          narrow
            ? { ...editorPartServingsStyle, ...editorPartNarrowServingsStyle }
            : editorPartServingsStyle
        }
      >
        <Text variant="caption" textId="food.mealEditor.servings" />
        <div style={editorPartServingsInputStyle}>
          <TextField
            label={
              <Text
                variant="label"
                textId="food.mealEditor.servingsOf"
                values={{ name: part.title }}
              />
            }
            hideLabel
            type="number"
            min={1}
            max={MAX_MEAL_SERVINGS}
            step={1}
            value={part.servings}
            disabled={!owned}
            onChange={(event) => onServingsChange(event.target.value)}
            data-testid={`meal-editor-part-servings-${index}`}
          />
        </div>
      </div>
      {owned ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("food.mealEditor.removePart", { name: part.title })}
          onClick={onRemove}
          data-testid={`meal-editor-remove-part-${index}`}
        >
          <MaterialIcon name="close" size="1.25rem" color="currentColor" />
        </Button>
      ) : null}
    </li>
  );
};
