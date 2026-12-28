// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toRestoreFolderFailureTextId } from "./to-restore-folder-failure-text-id.js";

describe("toRestoreFolderFailureTextId", () => {
  it("names the taken name when the restore answers NAME_TAKEN", () => {
    const error = new ApiError(409, "NAME_TAKEN", "taken");

    expect(toRestoreFolderFailureTextId(error)).toBe("lists.folders.trash.nameTaken");
  });

  it("does not call a folder that is not trashed a taken name", () => {
    const error = new ApiError(409, "NOT_TRASHED", "not trashed");

    expect(toRestoreFolderFailureTextId(error)).toBe("lists.folders.trash.failed");
  });

  it("shows the generic failure for other errors", () => {
    expect(toRestoreFolderFailureTextId(new ApiError(500, "INTERNAL", "boom"))).toBe(
      "lists.folders.trash.failed",
    );
    expect(toRestoreFolderFailureTextId(new Error("network"))).toBe("lists.folders.trash.failed");
  });
});
