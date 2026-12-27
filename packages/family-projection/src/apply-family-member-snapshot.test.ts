// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { applyFamilyMemberSnapshot } from "./apply-family-member-snapshot.js";
import { fakeTransaction } from "../test/fake-transaction.js";
import type {
  FamilyMemberRoleStore,
  FamilyMemberSnapshot,
  FamilyMembershipStore,
  MembershipChange,
  StoredMembership,
} from "./types.js";

const familyId = randomUUID();
const userId = randomUUID();

interface StoredRole {
  readonly isAdmin: boolean;
  readonly sourceVersion: number;
}

const memoryStores = (
  storedMembership: StoredMembership | null = null,
  storedRole: StoredRole | null = null,
) => {
  const membershipWrites: { change: MembershipChange; isMember: boolean }[] = [];
  const roleWrites: StoredRole[] = [];
  let membership = storedMembership;
  let role = storedRole;
  const membershipStore: FamilyMembershipStore = {
    findStored: async () => membership,
    write: async (_tx, change, isMember) => {
      membershipWrites.push({ change, isMember });
      membership = { sourceVersion: change.sourceVersion };
    },
  };
  const roleStore: FamilyMemberRoleStore = {
    findSourceVersion: async () => role?.sourceVersion ?? null,
    write: async (_tx, _familyId, _userId, isAdmin, sourceVersion) => {
      roleWrites.push({ isAdmin, sourceVersion });
      role = { isAdmin, sourceVersion };
    },
    updateFlag: async () => undefined,
  };
  return { membershipStore, roleStore, membershipWrites, roleWrites };
};

const snapshot = (sourceVersion: number, isAdmin = false): FamilyMemberSnapshot => ({
  familyId,
  userId,
  sourceVersion,
  isAdmin,
});

describe("applyFamilyMemberSnapshot", () => {
  it("writes membership and role for a member food does not know", async () => {
    const { membershipStore, roleStore, membershipWrites, roleWrites } = memoryStores();

    await applyFamilyMemberSnapshot(
      fakeTransaction(),
      snapshot(2, true),
      membershipStore,
      roleStore,
    );

    expect(membershipWrites).toEqual([
      {
        change: { familyId, userId, sourceVersion: 2, isMember: true },
        isMember: true,
      },
    ]);
    expect(roleWrites).toEqual([{ isAdmin: true, sourceVersion: 2 }]);
  });

  it("applies membership stored at the same version, which a gap may have left false", async () => {
    const { membershipStore, roleStore, membershipWrites } = memoryStores({ sourceVersion: 2 });

    await applyFamilyMemberSnapshot(fakeTransaction(), snapshot(2), membershipStore, roleStore);

    expect(membershipWrites.map((write) => write.isMember)).toEqual([true]);
  });

  it("applies a snapshot that is ahead of a stored version without throwing", async () => {
    const { membershipStore, roleStore, membershipWrites, roleWrites } = memoryStores(
      { sourceVersion: 1 },
      { isAdmin: false, sourceVersion: 1 },
    );

    await applyFamilyMemberSnapshot(
      fakeTransaction(),
      snapshot(5, true),
      membershipStore,
      roleStore,
    );

    expect(membershipWrites).toHaveLength(1);
    expect(roleWrites).toEqual([{ isAdmin: true, sourceVersion: 5 }]);
  });

  it("does not bring back a member removed at a later version", async () => {
    const { membershipStore, roleStore, membershipWrites, roleWrites } = memoryStores({
      sourceVersion: 3,
    });

    await applyFamilyMemberSnapshot(fakeTransaction(), snapshot(2), membershipStore, roleStore);

    expect(membershipWrites).toEqual([]);
    expect(roleWrites).toEqual([{ isAdmin: false, sourceVersion: 2 }]);
  });

  it("does not overwrite a role that is already stored at the same version", async () => {
    const { membershipStore, roleStore, roleWrites } = memoryStores(
      { sourceVersion: 2 },
      { isAdmin: true, sourceVersion: 2 },
    );

    await applyFamilyMemberSnapshot(
      fakeTransaction(),
      snapshot(2, false),
      membershipStore,
      roleStore,
    );

    expect(roleWrites).toEqual([]);
  });

  it("does not overwrite a role stored at a newer version", async () => {
    const { membershipStore, roleStore, roleWrites } = memoryStores(
      { sourceVersion: 1 },
      { isAdmin: true, sourceVersion: 4 },
    );

    await applyFamilyMemberSnapshot(
      fakeTransaction(),
      snapshot(2, false),
      membershipStore,
      roleStore,
    );

    expect(roleWrites).toEqual([]);
  });
});
