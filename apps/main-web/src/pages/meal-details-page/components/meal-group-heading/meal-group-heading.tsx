// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { ArchivedMealBadge } from "../../../../food/components/archived-meal-badge/archived-meal-badge.js";
import {
  mealGroupHeadingStyle,
  mealGroupLinkStyle,
  mealGroupTitleRowStyle,
  mealGroupTitleTextStyle,
} from "./styles.js";
import type { MealGroupHeadingProps } from "./types.js";

export const MealGroupHeading = ({ id, group }: MealGroupHeadingProps) => (
  <div style={mealGroupHeadingStyle}>
    <h3 id={id} style={mealGroupTitleRowStyle}>
      {group.own ? (
        <Text
          variant="label"
          element="span"
          textId="food.mealDetails.ownGroup"
          style={mealGroupTitleTextStyle}
        />
      ) : (
        <Link to={`/meals/${group.mealId}`} style={mealGroupLinkStyle}>
          <Text
            variant="label"
            element="span"
            value={group.title}
            style={mealGroupTitleTextStyle}
          />
          <MaterialIcon name="open_in_new" size="0.9375rem" color="currentColor" />
        </Link>
      )}
      {group.part?.archived ? <ArchivedMealBadge /> : null}
    </h3>
    {group.part === undefined ? null : (
      <Text
        variant="caption"
        textId="food.mealDetails.partServings"
        values={{ servings: group.part.servings, total: group.part.mealServings }}
      />
    )}
  </div>
);
