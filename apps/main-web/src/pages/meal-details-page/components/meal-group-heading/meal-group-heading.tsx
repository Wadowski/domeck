// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import {
  mealGroupArchivedStyle,
  mealGroupHeadingStyle,
  mealGroupLinkStyle,
  mealGroupTitleRowStyle,
} from "./styles.js";
import type { MealGroupHeadingProps } from "./types.js";

export const MealGroupHeading = ({ id, group }: MealGroupHeadingProps) => (
  <div style={mealGroupHeadingStyle}>
    <h3 id={id} style={mealGroupTitleRowStyle}>
      {group.own ? (
        <Text variant="label" element="span" textId="food.mealDetails.ownGroup" />
      ) : (
        <Link to={`/meals/${group.mealId}`} style={mealGroupLinkStyle}>
          <Text variant="label" element="span" value={group.title} />
        </Link>
      )}
      {group.part?.archived ? (
        <span style={mealGroupArchivedStyle}>
          <Text variant="caption" textId="food.mealDetails.archivedPart" />
        </span>
      ) : null}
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
