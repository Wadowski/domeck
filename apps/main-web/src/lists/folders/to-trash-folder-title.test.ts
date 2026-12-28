// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import type { FamilySummary } from "../../types.js";
import type { ListFolder } from "../types.js";
import { toTrashFolderTitle } from "./to-trash-folder-title.js";

const fakeT = ((key: string, values: { name: string; family: string }) =>
  `${key}|${values.name}|${values.family}`) as unknown as TFunction;

const family: FamilySummary = { id: "f1", name: "Kowalski" };

const folder = (ownerFamilyId: string | null): ListFolder =>
  ({ id: "d1", name: "Chores", ownerFamilyId }) as unknown as ListFolder;

describe("toTrashFolderTitle", () => {
  it("uses the folder name alone for a personal folder", () => {
    expect(toTrashFolderTitle(folder(null), [family], fakeT)).toBe("Chores");
  });

  it("adds the family name to a family folder", () => {
    expect(toTrashFolderTitle(folder("f1"), [family], fakeT)).toBe(
      "lists.folders.trash.familyFolder|Chores|Kowalski",
    );
  });

  it("falls back to the folder name when the family is not known", () => {
    expect(toTrashFolderTitle(folder("f2"), [family], fakeT)).toBe("Chores");
  });
});
