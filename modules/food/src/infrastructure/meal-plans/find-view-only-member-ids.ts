// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";

export const findViewOnlyMemberIds = async (
  db: ModuleDatabase | ModuleTransaction,
  familyId: string,
): Promise<string[]> => {
  const rows = await db.foodMealPlanAccess.findMany({
    where: { familyId, accessType: "view" },
    select: { memberUserId: true },
  });
  return rows.map((row) => row.memberUserId);
};
