// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCreatedListView } from "./to-created-list-view.js";
import type { CreatedList } from "./types.js";

const shopping = { listType: "shopping", ownerFamilyId: null, folderId: null } as const;
const familyList = { listType: "general", ownerFamilyId: "f1", folderId: null } as const;
const folderList = { listType: "general", ownerFamilyId: null, folderId: "d1" } as CreatedList;

describe("toCreatedListView", () => {
  it("stays in a view the new list belongs to", () => {
    expect(toCreatedListView("shopping", shopping)).toBe("shopping");
    expect(toCreatedListView("personal", shopping)).toBe("personal");
    expect(toCreatedListView("family-f1", familyList)).toBe("family-f1");
    expect(toCreatedListView("general", familyList)).toBe("general");
  });

  it("stays in a folder view only when the new list is in that folder", () => {
    expect(toCreatedListView("folder-d1", folderList)).toBe("folder-d1");
    expect(toCreatedListView("folder-d2", folderList)).toBe("all");
    expect(toCreatedListView("folder-d1", shopping)).toBe("all");
  });

  it("goes to all lists when the new list belongs elsewhere", () => {
    expect(toCreatedListView("general", shopping)).toBe("all");
    expect(toCreatedListView("family-f2", familyList)).toBe("all");
    expect(toCreatedListView("personal", familyList)).toBe("all");
    expect(toCreatedListView("all", shopping)).toBe("all");
  });
});
