// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card } from "@offgrid/ui";
import { Fragment } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { MealGroupDivider } from "../meal-group-section/meal-group-divider.js";
import { MealGroupSection } from "../meal-group-section/meal-group-section.js";
import { MealIngredientLines } from "../meal-ingredient-lines/meal-ingredient-lines.js";
import { mealGroupsStyle } from "./styles.js";
import type { MealIngredientsCardProps } from "./types.js";

export const MealIngredientsCard = ({ ingredients, groups }: MealIngredientsCardProps) => (
  <Card variant="outlined" labelledBy="meal-ingredients-heading" testId="meal-ingredients-card">
    <MealCardHeading id="meal-ingredients-heading" textId="food.mealDetails.ingredientsHeading" />
    {groups === undefined ? (
      <MealIngredientLines ingredients={ingredients} />
    ) : (
      <div style={mealGroupsStyle}>
        {groups
          .filter((group) => group.ingredients.length > 0)
          .map((group, index) => (
            <Fragment key={`${group.mealId}-${group.own ? "own" : "part"}`}>
              {index > 0 ? <MealGroupDivider /> : null}
              <MealGroupSection headingId={`meal-ingredients-group-${index}`} group={group}>
                <MealIngredientLines ingredients={group.ingredients} />
              </MealGroupSection>
            </Fragment>
          ))}
      </div>
    )}
  </Card>
);
