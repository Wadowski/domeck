// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import type { TitledCalendarSection } from "../../calendars/types.js";
import { toCalendarOptionGroups } from "./to-calendar-option-groups.js";

const calendarNamed = (name: string) =>
  calendarSchema.parse({
    id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    name,
    color: "teal",
    familyId: null,
    isDefault: false,
    managedByModule: null,
  });

const labelsOf = (familyName: string | undefined, ...names: string[]) => {
  const section: TitledCalendarSection = {
    key: "section",
    title: "Title",
    familyName,
    calendars: names.map(calendarNamed),
  };
  return toCalendarOptionGroups((calendar, family) => `${calendar} @ ${family}`, [section]).flatMap(
    (group) => group.options.map((option) => option.label),
  );
};

describe("toCalendarOptionGroups", () => {
  it("adds the family name to a family calendar", () => {
    expect(labelsOf("The Smiths", "Chores")).toEqual(["Chores @ The Smiths"]);
  });

  it("keeps the plain name when it is the family name already", () => {
    expect(labelsOf("The Smiths", "The Smiths")).toEqual(["The Smiths"]);
  });

  it("keeps the plain name of a personal calendar or one of an unknown family", () => {
    expect(labelsOf(undefined, "Studio")).toEqual(["Studio"]);
  });
});
