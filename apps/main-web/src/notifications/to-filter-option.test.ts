// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFilterOption } from "./to-filter-option.js";

describe("toFilterOption", () => {
  it("keeps a known option", () => {
    expect(toFilterOption("lists")).toBe("lists");
  });

  it.each(["", "unheard-of"])("reads %j as All", (value) => {
    expect(toFilterOption(value)).toBe("all");
  });
});
