// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useCollapsedCalendarSections } from "./use-collapsed-calendar-sections.js";

describe("useCollapsedCalendarSections", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("starts with every section expanded", () => {
    const { result } = renderHook(useCollapsedCalendarSections);

    expect(result.current.collapsed.size).toBe(0);
  });

  it("collapses and expands a section", () => {
    const { result } = renderHook(useCollapsedCalendarSections);

    act(() => result.current.toggleSection("personal"));
    expect(result.current.collapsed.has("personal")).toBe(true);

    act(() => result.current.toggleSection("personal"));
    expect(result.current.collapsed.has("personal")).toBe(false);
  });

  it("remembers a collapsed section for the next mount", () => {
    const first = renderHook(useCollapsedCalendarSections);
    act(() => first.result.current.toggleSection("family-1"));
    first.unmount();

    const second = renderHook(useCollapsedCalendarSections);

    expect([...second.result.current.collapsed]).toEqual(["family-1"]);
  });
});
