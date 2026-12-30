// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { compareReleaseVersions } from "./compare-release-versions.js";

describe("compareReleaseVersions with pre-releases", () => {
  it("orders beta, release candidate and release of the same version", () => {
    const shuffled = ["1.3.0", "1.3.0-rc.10", "1.2.9", "1.3.0-beta.1", "1.3.0-rc.2"];

    expect(shuffled.sort(compareReleaseVersions)).toEqual([
      "1.2.9",
      "1.3.0-beta.1",
      "1.3.0-rc.2",
      "1.3.0-rc.10",
      "1.3.0",
    ]);
  });
});
