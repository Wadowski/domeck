// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { sortLinkedItems } from "./sort-linked-items.js";
import type { LinkedItem } from "./types.js";

const item = (id: string, entityType: LinkedItem["entityType"]): LinkedItem => ({
  id,
  entityType,
  title: id,
});

describe("sortLinkedItems", () => {
  it("orders by type and keeps the given order within a type", () => {
    const items = [
      item("list", "list"),
      item("second-file", "file"),
      item("note", "note"),
      item("first-file", "file"),
      item("event", "calendar-event"),
    ];

    expect(sortLinkedItems(items).map((sorted) => sorted.id)).toEqual([
      "event",
      "second-file",
      "first-file",
      "note",
      "list",
    ]);
  });
});
