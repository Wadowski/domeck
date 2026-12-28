// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderDepth } from "./folder-depth.js";
import { toFolderIndex } from "./to-folder-index.js";

const folder = (folderId: string, parentId: string | null) => ({ folderId, parentId });

describe("folderDepth", () => {
  it("counts a root folder as depth one and each level below it as one more", () => {
    const folders = toFolderIndex([
      folder("root", null),
      folder("child", "root"),
      folder("grandchild", "child"),
    ]);

    expect(folderDepth(folders, "root")).toBe(1);
    expect(folderDepth(folders, "grandchild")).toBe(3);
  });
});
