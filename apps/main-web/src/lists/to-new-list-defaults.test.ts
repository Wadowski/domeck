// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNewListDefaults } from "./to-new-list-defaults.js";
import type { ListFolder } from "./types.js";

const folder = (id: string, ownerFamilyId: string | null): ListFolder =>
  ({ id, ownerFamilyId, ownerUserId: null, name: "Pantry" }) as unknown as ListFolder;

describe("toNewListDefaults", () => {
  it("starts a general personal list from the all view", () => {
    expect(toNewListDefaults("all", [])).toEqual({
      listType: "general",
      familyId: null,
      folderId: null,
    });
  });

  it("starts a shopping list from the shopping view", () => {
    expect(toNewListDefaults("shopping", [])).toEqual({
      listType: "shopping",
      familyId: null,
      folderId: null,
    });
  });

  it("starts a list of the family from a family view", () => {
    expect(toNewListDefaults("family-f1", [])).toEqual({
      listType: "general",
      familyId: "f1",
      folderId: null,
    });
  });

  it("starts a list in the folder and its space from a folder view", () => {
    expect(toNewListDefaults("folder-d1", [folder("d1", "f1")])).toEqual({
      listType: "general",
      familyId: "f1",
      folderId: "d1",
    });
  });

  it("starts a personal list in a personal folder view", () => {
    expect(toNewListDefaults("folder-d2", [folder("d2", null)])).toEqual({
      listType: "general",
      familyId: null,
      folderId: "d2",
    });
  });

  it("starts without a folder when the folder is unknown", () => {
    expect(toNewListDefaults("folder-gone", [])).toEqual({
      listType: "general",
      familyId: null,
      folderId: null,
    });
  });
});
