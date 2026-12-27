// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { familyMemberSyncedV1 } from "@offgrid/contracts";
import { applyFamilyMemberSnapshot, requireFamilyId } from "@offgrid/family-projection";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { findFamilyMemberRoleSourceVersion } from "./find-family-member-role-source-version.js";
import { findFoodMembership } from "./find-food-membership.js";
import { updateFamilyMemberRoleFlag } from "./update-family-member-role-flag.js";
import { writeFamilyMemberRole } from "./write-family-member-role.js";
import { writeFoodMembership } from "./write-food-membership.js";

export const familyMemberSyncedHandler = async (
  db: ModuleDatabase,
  event: EventOf<typeof familyMemberSyncedV1>,
): Promise<void> => {
  const snapshot = {
    familyId: requireFamilyId(event.familyId),
    userId: event.payload.userId,
    sourceVersion: event.sourceVersion,
    isAdmin: event.payload.role === "admin",
  };
  await db.$transaction((tx) =>
    applyFamilyMemberSnapshot(
      tx,
      snapshot,
      { findStored: findFoodMembership, write: writeFoodMembership },
      {
        findSourceVersion: findFamilyMemberRoleSourceVersion,
        write: writeFamilyMemberRole,
        updateFlag: updateFamilyMemberRoleFlag,
      },
    ),
  );
};
