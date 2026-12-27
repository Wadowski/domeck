// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { calendarMealReminderWithdrawnV1 } from "./calendar-meal-reminder-withdrawn-v1.js";

const eventId = "0195e9a4-7c1d-7b2e-8f3a-1234567890ab";
const userId = "0195e9a4-7c1d-7b2e-8f3a-abcdefabcdef";

describe("calendarMealReminderWithdrawnV1", () => {
  it("accepts exactly the event and recipient ids", () => {
    expect(calendarMealReminderWithdrawnV1.schema.safeParse({ eventId, userId }).success).toBe(
      true,
    );
  });

  it("refuses a title and a payload without the recipient", () => {
    expect(
      calendarMealReminderWithdrawnV1.schema.safeParse({ eventId, userId, title: "Dinner" })
        .success,
    ).toBe(false);
    expect(calendarMealReminderWithdrawnV1.schema.safeParse({ eventId }).success).toBe(false);
  });
});
