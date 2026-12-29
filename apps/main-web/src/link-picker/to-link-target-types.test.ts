// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkTargetTypes } from "./to-link-target-types.js";

describe("toLinkTargetTypes", () => {
  it.each(["calendar-event", "file", "list", "meal", "note"] as const)(
    "offers every linkable type to a %s",
    (subjectType) => {
      expect(toLinkTargetTypes(subjectType)).toEqual([
        "calendar-event",
        "note",
        "list",
        "file",
        "meal",
      ]);
    },
  );
});
