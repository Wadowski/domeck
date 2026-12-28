// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isFolderHiddenByAncestor } from "./is-folder-hidden-by-ancestor.js";
import { toFolderIndex } from "./to-folder-index.js";

const folder = (folderId: string, parentId: string | null, deletedAt: Date | null = null) => ({
  folderId,
  parentId,
  deletedAt,
});

describe("isFolderHiddenByAncestor", () => {
  const trashedAt = new Date("2026-02-01T00:00:00Z");

  it("hides a folder whose ancestor is trashed", () => {
    const folders = toFolderIndex([folder("root", null, trashedAt), folder("child", "root")]);

    expect(isFolderHiddenByAncestor(folders, "child")).toBe(true);
  });

  it("does not hide a folder itself trashed while its ancestors are live", () => {
    const folders = toFolderIndex([folder("root", null), folder("child", "root", trashedAt)]);

    expect(isFolderHiddenByAncestor(folders, "child")).toBe(false);
  });
});
