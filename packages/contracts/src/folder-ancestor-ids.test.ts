// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderAncestorIds } from "./folder-ancestor-ids.js";

describe("folderAncestorIds", () => {
  it("lists the parent chain from the nearest ancestor to the root", () => {
    const folders = new Map([
      ["root", { parentId: null }],
      ["child", { parentId: "root" }],
      ["grandchild", { parentId: "child" }],
    ]);

    expect(folderAncestorIds(folders, "grandchild")).toEqual(["child", "root"]);
  });

  it("returns no ancestors for a root folder or an unknown folder", () => {
    const folders = new Map([["root", { parentId: null }]]);

    expect(folderAncestorIds(folders, "root")).toEqual([]);
    expect(folderAncestorIds(folders, "missing")).toEqual([]);
  });

  it("stops when the parent chain loops back on itself", () => {
    const folders = new Map([
      ["a", { parentId: "b" }],
      ["b", { parentId: "a" }],
    ]);

    expect(folderAncestorIds(folders, "a")).toEqual(["b", "a"]);
  });
});
