// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { isForbiddenError } from "./is-forbidden-error.js";

describe("isForbiddenError", () => {
  it("is true for a refusal with status 403", () => {
    expect(isForbiddenError(new ApiError(403, "ACCESS_DENIED", "refused"))).toBe(true);
  });

  it("is false for another status or a plain error", () => {
    expect(isForbiddenError(new ApiError(404, "NOT_FOUND", "missing"))).toBe(false);
    expect(isForbiddenError(new Error("offline"))).toBe(false);
  });
});
