// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import type {
  FamilyMemberRoleStore,
  FamilyMemberSnapshot,
  FamilyMembershipStore,
} from "./types.js";

export const applyFamilyMemberSnapshot = async (
  tx: ModuleTransaction,
  snapshot: FamilyMemberSnapshot,
  membershipStore: FamilyMembershipStore,
  roleStore: FamilyMemberRoleStore,
): Promise<void> => {
  await withFamilyContext(tx, snapshot.familyId);
  const storedMembership = await membershipStore.findStored(tx, snapshot.familyId, snapshot.userId);
  if (storedMembership === null || storedMembership.sourceVersion <= snapshot.sourceVersion) {
    await membershipStore.write(
      tx,
      {
        familyId: snapshot.familyId,
        userId: snapshot.userId,
        sourceVersion: snapshot.sourceVersion,
        isMember: true,
      },
      true,
    );
  }
  const storedRoleVersion = await roleStore.findSourceVersion(
    tx,
    snapshot.familyId,
    snapshot.userId,
  );
  if (storedRoleVersion === null || storedRoleVersion < snapshot.sourceVersion) {
    await roleStore.write(
      tx,
      snapshot.familyId,
      snapshot.userId,
      snapshot.isAdmin,
      snapshot.sourceVersion,
    );
  }
};
