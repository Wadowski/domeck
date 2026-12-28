// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useCollapsibleCalendarSections } from "./use-collapsible-calendar-sections.js";

const STUDIO = calendarSchema.parse({
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "Studio",
  color: "teal",
  familyId: null,
  isDefault: false,
  managedByModule: null,
});

describe("useCollapsibleCalendarSections", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("gives each section an expanded state and a test id", () => {
    const { result } = renderHook(() => useCollapsibleCalendarSections([STUDIO]));

    expect(result.current).toEqual([
      expect.objectContaining({
        key: "personal",
        expanded: true,
        testId: "calendar-section-personal",
        calendars: [STUDIO],
      }),
    ]);
  });

  it("collapses the section that is toggled", () => {
    const { result } = renderHook(() => useCollapsibleCalendarSections([STUDIO]));

    act(() => result.current[0]!.onToggle());

    expect(result.current[0]!.expanded).toBe(false);
  });
});
