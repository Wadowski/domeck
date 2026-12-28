// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it } from "vitest";
import { COLLAPSED_SECTIONS_KEY } from "./constants.js";
import { readCollapsedSections } from "./read-collapsed-sections.js";
import { writeCollapsedSections } from "./write-collapsed-sections.js";

describe("readCollapsedSections", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("returns the section keys that were written", () => {
    writeCollapsedSections(new Set(["personal", "family-1"]));

    expect([...readCollapsedSections()].sort()).toEqual(["family-1", "personal"]);
  });

  it("collapses nothing when nothing was stored", () => {
    expect(readCollapsedSections().size).toBe(0);
  });

  it("collapses nothing when the stored value is not valid JSON", () => {
    window.localStorage.setItem(COLLAPSED_SECTIONS_KEY, "{not json");

    expect(readCollapsedSections().size).toBe(0);
  });

  it("collapses nothing when the stored value has the wrong shape", () => {
    window.localStorage.setItem(COLLAPSED_SECTIONS_KEY, JSON.stringify({ personal: true }));

    expect(readCollapsedSections().size).toBe(0);
  });
});
