// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { collectFolderSubtree } from "./collect-folder-subtree.js";

const folder = (folderId: string, parentId: string | null) => ({ folderId, parentId });

describe("collectFolderSubtree", () => {
  it("returns the folder first, then its descendants, and leaves out other folders", () => {
    const folders = [
      folder("root", null),
      folder("child", "root"),
      folder("grandchild", "child"),
      folder("other", null),
    ];

    expect(collectFolderSubtree(folders, "root").map((item) => item.folderId)).toEqual([
      "root",
      "child",
      "grandchild",
    ]);
  });
});
