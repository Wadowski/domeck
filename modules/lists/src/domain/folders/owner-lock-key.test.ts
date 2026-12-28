// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { ownerLockKey } from "./owner-lock-key.js";

describe("ownerLockKey", () => {
  it("keys a personal owner by the user", () => {
    expect(ownerLockKey({ ownerUserId: "user-1", ownerFamilyId: null })).toBe("user:user-1");
  });

  it("keys a family owner by the family", () => {
    expect(ownerLockKey({ ownerUserId: null, ownerFamilyId: "family-1" })).toBe("family:family-1");
  });
});
