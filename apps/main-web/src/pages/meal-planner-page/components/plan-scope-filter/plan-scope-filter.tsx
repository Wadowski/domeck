// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanScopeFilter } from "@domeck/contracts";
import { SegmentedControl } from "@domeck/ui";
import type { PlanScopeFilterProps } from "./types.js";

export const PlanScopeFilter = ({ value, onChange }: PlanScopeFilterProps) => (
  <SegmentedControl<FoodMealPlanScopeFilter>
    labelTextId="food.planner.plansToShow"
    value={value}
    onChange={onChange}
    options={[
      { value: "mine", labelTextId: "food.planner.scope.mine" },
      { value: "family", labelTextId: "food.planner.scope.family" },
      { value: "all", labelTextId: "food.planner.scope.all" },
    ]}
  />
);
