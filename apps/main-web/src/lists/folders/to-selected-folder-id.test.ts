// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSelectedFolderId } from "./to-selected-folder-id.js";

describe("toSelectedFolderId", () => {
  it("returns the folder id for a folder view", () => {
    expect(toSelectedFolderId("folder-abc")).toBe("abc");
  });

  it("returns null for other views", () => {
    expect(toSelectedFolderId("all")).toBe(null);
    expect(toSelectedFolderId("family-abc")).toBe(null);
    expect(toSelectedFolderId("folder-")).toBe(null);
  });
});
