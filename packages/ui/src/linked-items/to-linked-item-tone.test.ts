// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkedItemTone } from "./to-linked-item-tone.js";

describe("toLinkedItemTone", () => {
  it.each([
    ["calendar-event", undefined, "event"],
    ["note", undefined, "note"],
    ["list", undefined, "list"],
    ["file", undefined, "file"],
    ["file", false, "file"],
    ["file", true, "folder"],
  ] as const)("maps %s with folder %s to %s", (entityType, isFolder, tone) => {
    expect(toLinkedItemTone(entityType, isFolder)).toBe(tone);
  });
});
