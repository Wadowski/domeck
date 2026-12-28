// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListFolder } from "../types.js";
import { canAddSubfolder } from "./can-add-subfolder.js";

const folderAt = (id: string, parentId: string | null): ListFolder =>
  ({ id, parentId }) as unknown as ListFolder;

const chainOf = (depth: number): ListFolder[] =>
  Array.from({ length: depth }, (_, index) =>
    folderAt(`f${index + 1}`, index === 0 ? null : `f${index}`),
  );

describe("canAddSubfolder", () => {
  it("allows a subfolder while the new folder stays within five levels", () => {
    const folders = chainOf(4);
    expect(canAddSubfolder(folders, "f4")).toBe(true);
  });

  it("refuses a subfolder under a fifth-level folder", () => {
    const folders = chainOf(5);
    expect(canAddSubfolder(folders, "f5")).toBe(false);
  });

  it("allows a subfolder under a top-level folder", () => {
    expect(canAddSubfolder([folderAt("root", null)], "root")).toBe(true);
  });
});
