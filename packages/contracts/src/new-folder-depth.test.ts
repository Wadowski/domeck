// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { newFolderDepth } from "./new-folder-depth.js";
import { toFolderIndex } from "./to-folder-index.js";

const folder = (folderId: string, parentId: string | null) => ({ folderId, parentId });

describe("newFolderDepth", () => {
  const folders = toFolderIndex([
    folder("root", null),
    folder("child", "root"),
    folder("grandchild", "child"),
  ]);

  it("returns depth 1 for a root folder", () => {
    expect(newFolderDepth(folders, null)).toBe(1);
  });

  it("returns one more than the parent depth", () => {
    expect(newFolderDepth(folders, "root")).toBe(2);
    expect(newFolderDepth(folders, "grandchild")).toBe(4);
  });
});
