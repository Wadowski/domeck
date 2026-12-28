// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListFolderRow } from "../../types.js";
import { isHiddenFolder } from "./is-hidden-folder.js";
import { toFolderIndex } from "./to-folder-index.js";

const folder = (
  folderId: string,
  parentId: string | null,
  deletedAt: Date | null = null,
): ListFolderRow => ({
  folderId,
  parentId,
  familyId: null,
  userId: "user",
  name: folderId,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  deletedAt,
});

describe("isHiddenFolder", () => {
  it("shows a live folder under live ancestors", () => {
    const folders = toFolderIndex([folder("root", null), folder("child", "root")]);

    expect(isHiddenFolder(folders, "child")).toBe(false);
  });

  it("hides a trashed folder itself", () => {
    const folders = toFolderIndex([folder("root", null, new Date(0))]);

    expect(isHiddenFolder(folders, "root")).toBe(true);
  });

  it("hides a folder whose ancestor is trashed", () => {
    const folders = toFolderIndex([folder("root", null, new Date(0)), folder("child", "root")]);

    expect(isHiddenFolder(folders, "child")).toBe(true);
  });

  it("hides a folder that is not in the index", () => {
    expect(isHiddenFolder(toFolderIndex([]), "missing")).toBe(true);
  });
});
