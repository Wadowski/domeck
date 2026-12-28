// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isWithinFolderDepthLimit } from "./is-within-folder-depth-limit.js";

describe("isWithinFolderDepthLimit", () => {
  it("accepts depths up to the folder depth limit", () => {
    expect(isWithinFolderDepthLimit(5)).toBe(true);
  });

  it("refuses a depth one past the folder depth limit", () => {
    expect(isWithinFolderDepthLimit(6)).toBe(false);
  });
});
