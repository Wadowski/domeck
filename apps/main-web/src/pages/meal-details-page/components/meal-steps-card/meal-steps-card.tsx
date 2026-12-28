// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, MealStepRow } from "@offgrid/ui";
import { Fragment } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { MealGroupDivider } from "../meal-group-section/meal-group-divider.js";
import { MealGroupSection } from "../meal-group-section/meal-group-section.js";
import { mealGroupsStyle, mealStepsListStyle } from "./styles.js";
import type { MealStepsCardProps } from "./types.js";
import { toStepGroupStarts } from "./to-step-group-starts.js";

export const MealStepsCard = ({ steps, groups }: MealStepsCardProps) => {
  const starts = groups === undefined ? [] : toStepGroupStarts(groups);
  return (
    <Card variant="outlined" labelledBy="meal-steps-heading" testId="meal-steps-card">
      <MealCardHeading id="meal-steps-heading" textId="food.mealDetails.stepsHeading" />
      {groups === undefined ? (
        <ol style={mealStepsListStyle}>
          {steps.map((step, index) => (
            <MealStepRow
              key={`${index}-${step.instruction}`}
              number={index + 1}
              instruction={step.instruction}
              prep={step.prep}
            />
          ))}
        </ol>
      ) : (
        <div style={mealGroupsStyle}>
          {groups
            .map((group, groupIndex) => ({ group, groupIndex }))
            .filter(({ group }) => group.steps.length > 0)
            .map(({ group, groupIndex }, position) => (
              <Fragment key={`${group.mealId}-${group.own ? "own" : "part"}`}>
                {position > 0 ? <MealGroupDivider /> : null}
                <MealGroupSection headingId={`meal-steps-group-${groupIndex}`} group={group}>
                  <ol style={mealStepsListStyle}>
                    {group.steps.map((step, index) => (
                      <MealStepRow
                        key={`${index}-${step.instruction}`}
                        number={(starts[groupIndex] ?? 1) + index}
                        instruction={step.instruction}
                        prep={step.prep}
                      />
                    ))}
                  </ol>
                </MealGroupSection>
              </Fragment>
            ))}
        </div>
      )}
    </Card>
  );
};
