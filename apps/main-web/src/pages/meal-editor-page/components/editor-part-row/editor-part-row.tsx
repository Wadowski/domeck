// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import type { EditorPartRowProps } from "../../types.js";
import {
  editorPartArchivedStyle,
  editorPartNameStyle,
  editorPartRowStyle,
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

  return (
    <li style={editorPartRowStyle} data-testid={`meal-editor-part-${index}`}>
      <div style={editorPartNameStyle}>
        <Text variant="body" element="span" value={part.title} />
        <Text
          variant="caption"
          textId="food.mealEditor.ofServings"
          values={{ count: part.mealServings }}
        />
        {part.archived ? (
          <span style={editorPartArchivedStyle}>
            <Text variant="caption" textId="food.mealEditor.archivedPart" />
          </span>
        ) : null}
        {part.archived ? (
          <Text variant="caption" textId="food.mealEditor.archivedPartNote" />
        ) : null}
      </div>
      <div style={editorPartServingsStyle}>
        <Text variant="caption" textId="food.mealEditor.servings" />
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
          max={1000}
          step={1}
          value={part.servings}
          disabled={!owned}
          onChange={(event) => onServingsChange(event.target.value)}
          data-testid={`meal-editor-part-servings-${index}`}
        />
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
