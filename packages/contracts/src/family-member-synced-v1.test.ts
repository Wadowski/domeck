// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { familyMemberSyncedV1 } from "./family-member-synced-v1.js";

describe("family-member-synced-v1 payload", () => {
  it("accepts a user id and a family role", () => {
    const payload = { userId: randomUUID(), role: "admin" };

    expect(familyMemberSyncedV1.schema.parse(payload)).toEqual(payload);
  });

  it("drops a display name from the parsed payload", () => {
    const payload = { userId: randomUUID(), role: "member", displayName: "Ada" };

    expect(Object.keys(familyMemberSyncedV1.schema.parse(payload))).not.toContain("displayName");
  });

  it("refuses a user id that is not a uuid", () => {
    expect(familyMemberSyncedV1.schema.safeParse({ userId: "nope", role: "member" }).success).toBe(
      false,
    );
  });

  it("refuses a role that is not a family role", () => {
    expect(
      familyMemberSyncedV1.schema.safeParse({ userId: randomUUID(), role: "owner" }).success,
    ).toBe(false);
  });
});
