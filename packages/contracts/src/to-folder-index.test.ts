// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFolderIndex } from "./to-folder-index.js";

describe("toFolderIndex", () => {
  it("indexes each folder by its id", () => {
    const index = toFolderIndex([{ folderId: "a", parentId: null }]);

    expect(index.get("a")).toEqual({ folderId: "a", parentId: null });
    expect(index.has("b")).toBe(false);
  });
});
