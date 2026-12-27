// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { calendarMealReminderDueV1 } from "./calendar-meal-reminder-due-v1.js";
import { EVENT_TITLE_MAX_LENGTH } from "./constants.js";

const payload = {
  eventId: "0195e9a4-7c1d-7b2e-8f3a-1234567890ab",
  userId: "0195e9a4-7c1d-7b2e-8f3a-abcdefabcdef",
  itemId: "0195e9a4-7c1d-7b2e-8f3a-fedcbafedcba",
  date: "2026-11-20",
  kind: "meal",
  title: "Dinner: Stew",
};

const accepts = (change: Record<string, unknown>): boolean =>
  calendarMealReminderDueV1.schema.safeParse({ ...payload, ...change }).success;

describe("calendarMealReminderDueV1", () => {
  it.each(["meal", "prep"])("accepts a %s reminder", (kind) => {
    expect(accepts({ kind })).toBe(true);
  });

  it("requires a title of a bounded length", () => {
    expect(accepts({ title: undefined })).toBe(false);
    expect(accepts({ title: "" })).toBe(false);
    expect(accepts({ title: "a".repeat(EVENT_TITLE_MAX_LENGTH) })).toBe(true);
    expect(accepts({ title: "a".repeat(EVENT_TITLE_MAX_LENGTH + 1) })).toBe(false);
  });

  it("refuses a date that does not exist, an unknown kind and any extra field", () => {
    expect(accepts({ date: "2026-02-30" })).toBe(false);
    expect(accepts({ kind: "snack" })).toBe(false);
    expect(accepts({ description: "Grandma's recipe" })).toBe(false);
  });
});
