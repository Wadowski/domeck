// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { WeekArrows } from "../../../../layouts/week-arrows/week-arrows.js";
import { PlanScopeFilter } from "../plan-scope-filter/plan-scope-filter.js";
import { toolbarRowStyle, toolbarStackStyle, totalsNoteStyle } from "./styles.js";
import type { PlannerToolbarProps } from "./types.js";

export const PlannerToolbar = ({ wide, from, to, scopeFilter, onStep }: PlannerToolbarProps) => {
  const arrows = <WeekArrows from={from} to={to} spread={!wide} onStep={onStep} />;

  if (!wide) {
    return (
      <div style={toolbarStackStyle}>
        {arrows}
        {scopeFilter === undefined ? null : <PlanScopeFilter {...scopeFilter} />}
      </div>
    );
  }
  if (scopeFilter === undefined) {
    return arrows;
  }
  return (
    <div style={toolbarRowStyle}>
      {arrows}
      <Text
        variant="status"
        element="span"
        style={totalsNoteStyle}
        textId="food.planner.totalsNote"
      />
      <PlanScopeFilter {...scopeFilter} />
    </div>
  );
};
