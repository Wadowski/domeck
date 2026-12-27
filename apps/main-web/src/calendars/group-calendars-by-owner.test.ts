// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { groupCalendarsByOwner } from "./group-calendars-by-owner.js";

const BROWNS = { id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d", name: "The Browns" };
const SMITHS = { id: "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f", name: "The Smiths" };

const calendarNamed = (id: string, name: string, familyId: string | null) =>
  calendarSchema.parse({
    id,
    name,
    color: "teal",
    familyId,
    isDefault: false,
    managedByModule: null,
  });

const STUDIO = calendarNamed("9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f", "Studio", null);
const BINS = calendarNamed("2b7d4e6f-1a2b-4c3d-8e9f-0a1b2c3d4e5f", "Bins", SMITHS.id);
const CHORES = calendarNamed("3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f", "Chores", BROWNS.id);
const PETS = calendarNamed("7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c", "Pets", SMITHS.id);

const summaryOf = (...args: Parameters<typeof groupCalendarsByOwner>) =>
  groupCalendarsByOwner(...args).map((section) => [
    section.key,
    section.familyName,
    section.calendars.map((calendar) => calendar.name),
  ]);

describe("groupCalendarsByOwner", () => {
  it("lists personal calendars first, then families in the given order", () => {
    expect(summaryOf([BINS, CHORES, STUDIO, PETS], [BROWNS, SMITHS])).toEqual([
      ["personal", undefined, ["Studio"]],
      [BROWNS.id, "The Browns", ["Chores"]],
      [SMITHS.id, "The Smiths", ["Bins", "Pets"]],
    ]);
  });

  it("leaves out sections without calendars", () => {
    expect(summaryOf([STUDIO], [BROWNS, SMITHS])).toEqual([["personal", undefined, ["Studio"]]]);
  });

  it("keeps the calendars of a family that is not in the list in a section of its own", () => {
    expect(summaryOf([BINS, CHORES], [BROWNS])).toEqual([
      [BROWNS.id, "The Browns", ["Chores"]],
      [SMITHS.id, undefined, ["Bins"]],
    ]);
  });

  it("returns nothing when there are no calendars", () => {
    expect(summaryOf([], [BROWNS])).toEqual([]);
  });
});
