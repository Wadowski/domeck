// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isFolderVisible } from "./is-folder-visible.js";
import { toFolderIndex } from "./to-folder-index.js";

const folder = (folderId: string, parentId: string | null, deletedAt: Date | null = null) => ({
  folderId,
  parentId,
  deletedAt,
});

describe("isFolderVisible", () => {
  const trashedAt = new Date("2026-02-01T00:00:00Z");

  it("hides a trashed folder", () => {
    expect(isFolderVisible(toFolderIndex([folder("root", null, trashedAt)]), "root")).toBe(false);
  });

  it("hides a live folder under a trashed ancestor", () => {
    const folders = toFolderIndex([folder("root", null, trashedAt), folder("child", "root")]);

    expect(isFolderVisible(folders, "child")).toBe(false);
  });

  it("shows a live folder whose ancestors are all live", () => {
    const folders = toFolderIndex([folder("root", null), folder("child", "root")]);

    expect(isFolderVisible(folders, "child")).toBe(true);
  });

  it("hides a folder that is not in the index", () => {
    expect(isFolderVisible(toFolderIndex([]), "missing")).toBe(false);
  });
});
