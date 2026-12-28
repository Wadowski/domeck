// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { runAsActorContext } from "@offgrid/db";
import type { ModuleDatabase } from "@offgrid/db";
import { isPlanDateBeforeYesterday } from "../../domain/meal-plans/is-plan-date-before-yesterday.js";
import { publishMealPlanItemUpdated } from "../../events/meal-plans/publish-meal-plan-item-updated.js";
import { bumpMealPlanItemVersion } from "../../infrastructure/meal-plans/bump-meal-plan-item-version.js";
import { findMealPlanItemById } from "../../infrastructure/meal-plans/find-meal-plan-item-by-id.js";
import type { MealPlanActor } from "../../types.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { throwItemRevisionConflict } from "./throw-item-revision-conflict.js";

export const refreshPlannedItem = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  itemId: string,
): Promise<void> =>
  runAsActorContext(db, actor, async (tx) => {
    const item = await findMealPlanItemById(tx, itemId);
    if (
      item === null ||
      item.status !== "planned" ||
      isPlanDateBeforeYesterday(item.plan.planDate, new Date())
    ) {
      return;
    }
    const bumped = await bumpMealPlanItemVersion(tx, item.id, item.version);
    if (bumped === 0) {
      await throwItemRevisionConflict(tx, item.id);
    }
    const record = await readMealPlanItemRecord(tx, actor, item.id);
    await publishMealPlanItemUpdated(tx, record);
  });
