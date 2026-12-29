// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import { describe, expect, it } from "vitest";
import { filesLayoutStyle } from "./styles.js";

describe("filesLayoutStyle", () => {
  it("puts the drives before the files while no file is selected", () => {
    expect(filesLayoutStyle(false, false, true).gridTemplateColumns).toBe("15rem minmax(0, 1fr)");
  });

  it("replaces the drives with the details panel when there is no room for both", () => {
    expect(filesLayoutStyle(false, true, false).gridTemplateColumns).toBe(
      `minmax(0, 1fr) ${tokens.size.detailsPanel}`,
    );
  });

  it("shows the drives, the files and the details side by side on a wide screen", () => {
    expect(filesLayoutStyle(false, true, true).gridTemplateColumns).toBe(
      `15rem minmax(0, 1fr) ${tokens.size.detailsPanel}`,
    );
  });

  it("has one column on a narrow screen", () => {
    expect(filesLayoutStyle(true, true, false).gridTemplateColumns).toBe("minmax(0, 1fr)");
  });
});
