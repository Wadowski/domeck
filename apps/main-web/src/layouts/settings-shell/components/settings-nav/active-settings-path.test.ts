// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { activeSettingsPath } from "./active-settings-path.js";

const PATHS = ["/settings/profile", "/settings/families", "/admin"];

describe("activeSettingsPath", () => {
  it.each([
    ["/settings", "/settings/profile"],
    ["/settings/families/family-1", "/settings/families"],
    ["/admin/email", "/admin"],
  ])("marks the menu entry of %s", (pathname, expected) => {
    expect(activeSettingsPath(pathname, PATHS)).toBe(expected);
  });
});
