// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import type { MealPartResultsProps } from "../../../../types.js";
import { partResultMetaStyle, partResultRowStyle, partResultsStyle } from "./styles.js";

export const MealPartResults = ({ search, onAdd }: MealPartResultsProps) => {
  const { t } = useTranslation();

  if (search.status === "failed") {
    return (
      <>
        <Text variant="error" role="alert" textId="food.mealEditor.partSearchFailed" />
        <div>
          <Button variant="secondary" size="small" onClick={search.reload}>
            <Text variant="label" textId="food.mealEditor.tryAgain" />
          </Button>
        </div>
      </>
    );
  }
  if (search.status === "loading") {
    return <Text variant="caption" textId="food.mealEditor.searchingParts" />;
  }
  if (search.status === "ready" && search.candidates.length === 0) {
    return <Text variant="caption" textId="food.mealEditor.noPartMatch" />;
  }
  return (
    <ul style={partResultsStyle}>
      {search.candidates.map((candidate) => (
        <li key={candidate.mealId} className="og-divided-row" style={partResultRowStyle}>
          <span style={partResultMetaStyle}>
            <Text variant="body" element="span" value={candidate.title} />
            <Text
              variant="caption"
              textId="food.mealEditor.partServings"
              values={{ count: candidate.servings }}
            />
          </span>
          <Button
            variant="secondary"
            size="small"
            aria-label={t("food.mealEditor.addPart", { name: candidate.title })}
            onClick={() => onAdd(candidate)}
            data-testid={`meal-editor-add-part-${candidate.mealId}`}
          >
            <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            <Text variant="label" textId="food.mealEditor.add" />
          </Button>
        </li>
      ))}
    </ul>
  );
};
