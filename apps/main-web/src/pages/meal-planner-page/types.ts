// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanScopeFilter } from "@offgrid/contracts";
import type {
  AddMealPlanItemInput,
  EnergyByItem,
  MealPlanMember,
  PlanFoodType,
  PlanScope,
  PlannerItem,
  PlannerMeal,
  RefusableAsyncStatus,
} from "../../food/types.js";

export type PlannerDialog =
  | {
      kind: "add";
      date: string;
      foodType: PlanFoodType;
      meal?: PlannerMeal;
      target?: PlanScope;
    }
  | { kind: "move"; item: PlannerItem }
  | { kind: "actions"; item: PlannerItem }
  | null;

export type PlannedMealHandlers = {
  readonly onView: (item: PlannerItem) => void;
  readonly onMove: (item: PlannerItem) => void;
  readonly onRemove: (item: PlannerItem) => void;
};

export type PlannerViewProps = PlannedMealHandlers & {
  readonly days: readonly string[];
  readonly today: string;
  readonly itemsOn: (date: string) => readonly PlannerItem[];
  readonly myItemsOn: (date: string) => readonly PlannerItem[];
  readonly showAssignees: boolean;
  readonly addAllowed: boolean;
  readonly energyByItem: EnergyByItem;
  readonly overdueByItem: Readonly<Record<string, readonly string[]>>;
  readonly onAdd: (date: string, foodType: PlanFoodType) => void;
};

export type AddMealValues = Required<
  Pick<AddMealPlanItemInput, "mealId" | "foodType" | "startTime" | "scope">
> &
  Pick<AddMealPlanItemInput, "servings" | "assignees"> & {
    date: string;
  };

export type PlannerFamily = {
  readonly familyId: string | null;
  readonly userId: string;
  readonly members: readonly MealPlanMember[];
  readonly membersStatus: RefusableAsyncStatus;
  readonly reloadMembers: () => Promise<void>;
  readonly scope: FoodMealPlanScopeFilter;
  readonly setScope: (scope: FoodMealPlanScopeFilter) => void;
  readonly myAccess: MealPlanMember["access"] | undefined;
};
