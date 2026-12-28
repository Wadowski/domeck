// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListRecord } from "../../types.js";
import { toViewerList } from "./to-viewer-list.js";

const list: ListRecord = {
  id: "list-1",
  ownerUserId: "user-1",
  ownerFamilyId: null,
  folderId: "folder-1",
  title: "Groceries",
  listType: "general",
  archived: false,
  deletedAt: null,
  mentions: [],
  version: 1,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
};

describe("toViewerList", () => {
  it("keeps the folder for a manager", () => {
    expect(toViewerList(list, "manage").folderId).toBe("folder-1");
  });

  it("hides the folder from an editor and a viewer", () => {
    expect(toViewerList(list, "edit").folderId).toBeNull();
    expect(toViewerList(list, "view").folderId).toBeNull();
  });

  it("hides the folder when there is no access", () => {
    expect(toViewerList(list, null).folderId).toBeNull();
  });
});
