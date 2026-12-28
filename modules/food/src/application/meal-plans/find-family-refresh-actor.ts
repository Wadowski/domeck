// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withPlannedMealFamilyRefresh } from "@offgrid/db";
import type { ModuleDatabase } from "@offgrid/db";
import { findFamilyMemberIds } from "../../infrastructure/meal-plans/find-family-member-ids.js";
import { findPlanAccessTypes } from "../../infrastructure/meal-plans/find-plan-access-types.js";
import type { MealPlanActor } from "../../types.js";

export const findFamilyRefreshActor = (
  db: ModuleDatabase,
  familyId: string,
): Promise<MealPlanActor | null> =>
  db.$transaction(async (tx) => {
    await withPlannedMealFamilyRefresh(tx, familyId);
    const memberIds = await findFamilyMemberIds(tx, familyId);
    const accessTypes = await findPlanAccessTypes(tx, familyId);
    const editorId = memberIds.find((memberId) => (accessTypes.get(memberId) ?? "edit") !== "view");
    return editorId === undefined ? null : { userId: editorId, familyId };
  });
