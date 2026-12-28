// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListFolderRow } from "../../types.js";
import { toFolderIndex } from "./to-folder-index.js";
import { newFolderDepth } from "./new-folder-depth.js";

const folder = (folderId: string, parentId: string | null): ListFolderRow => ({
  folderId,
  parentId,
  familyId: null,
  userId: "user",
  name: folderId,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  deletedAt: null,
});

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
