// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, VersionHistory } from "@offgrid/ui";
import { PHONE_CHROME_MEDIA_QUERY, WIDE_MEAL_DETAILS_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { MealIngredientsCard } from "../meal-ingredients-card/meal-ingredients-card.js";
import { MealNutritionCard } from "../meal-nutrition-card/meal-nutrition-card.js";
import { MealStepsCard } from "../meal-steps-card/meal-steps-card.js";
import { mealDetailsColumnStyle, mealDetailsGridStyle } from "./styles.js";
import type { MealDetailsBodyProps } from "./types.js";

export const MealDetailsBody = ({ page, links }: MealDetailsBodyProps) => {
  const wide = useMediaQuery(WIDE_MEAL_DETAILS_MEDIA_QUERY);
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const ingredients = (
    <MealIngredientsCard ingredients={page.details.ingredients} groups={page.details.groups} />
  );
  const steps = <MealStepsCard steps={page.details.steps} groups={page.details.groups} />;
  const versions = (
    <Card variant="outlined">
      <VersionHistory versions={page.versions} />
    </Card>
  );
  const nutrition = <MealNutritionCard nutrition={page.nutrition} />;

  return wide ? (
    <div style={mealDetailsGridStyle}>
      {ingredients}
      <div style={mealDetailsColumnStyle}>
        {steps}
        {links}
        {versions}
      </div>
      {nutrition}
    </div>
  ) : (
    <div style={mealDetailsColumnStyle}>
      {phone ? nutrition : null}
      {ingredients}
      {steps}
      {links}
      {versions}
      {phone ? null : nutrition}
    </div>
  );
};
