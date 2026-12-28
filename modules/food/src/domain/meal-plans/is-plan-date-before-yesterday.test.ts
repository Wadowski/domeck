// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isPlanDateBeforeYesterday } from "./is-plan-date-before-yesterday.js";

describe("isPlanDateBeforeYesterday", () => {
  const now = new Date("2026-12-28T10:00:00.000Z");

  it("is true for a plan date earlier than yesterday (UTC)", () => {
    expect(isPlanDateBeforeYesterday(new Date("2026-12-26T00:00:00.000Z"), now)).toBe(true);
  });

  it("is false for yesterday, today and later plan dates", () => {
    expect(isPlanDateBeforeYesterday(new Date("2026-12-27T00:00:00.000Z"), now)).toBe(false);
    expect(isPlanDateBeforeYesterday(new Date("2026-12-28T00:00:00.000Z"), now)).toBe(false);
    expect(isPlanDateBeforeYesterday(new Date("2026-12-30T00:00:00.000Z"), now)).toBe(false);
  });
});
