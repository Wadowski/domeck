// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { MEAL_DISCOVERY_PATH } from "../../../../food/constants.js";
import { TodayButton } from "../../../../layouts/today-button/today-button.js";
import { buttonLabelStyle } from "../../styles.js";
import { actionsStyle } from "./styles.js";
import type { PlannerActionsProps } from "./types.js";

export const PlannerActions = ({ wide, addAllowed, onToday, onAdd }: PlannerActionsProps) => {
  const todayButton = <TodayButton testId="planner-today" touch={!wide} onClick={onToday} />;

  if (!wide) {
    return (
      <div style={actionsStyle}>
        <Button
          as={Link}
          to={MEAL_DISCOVERY_PATH}
          variant="secondary"
          size="icon"
          ariaLabelTextId="food.planner.findMeals"
          data-testid="planner-find-meals"
        >
          <MaterialIcon name="search" size="1.125rem" color="currentColor" />
        </Button>
        {todayButton}
      </div>
    );
  }
  return (
    <div style={actionsStyle}>
      {todayButton}
      <Button
        as={Link}
        to={MEAL_DISCOVERY_PATH}
        variant="secondary"
        size="small"
        data-testid="planner-find-meals"
      >
        <span style={buttonLabelStyle}>
          <MaterialIcon name="search" size="1.125rem" color="currentColor" />
          <Text variant="action" element="span" textId="food.planner.findMeals" />
        </span>
      </Button>
      {addAllowed ? (
        <Button size="small" onClick={onAdd} data-testid="planner-add">
          <span style={buttonLabelStyle}>
            <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            <Text variant="action" element="span" textId="food.planner.addMeal" />
          </span>
        </Button>
      ) : null}
    </div>
  );
};
