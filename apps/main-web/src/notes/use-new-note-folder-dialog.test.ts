// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useNewNoteFolderDialog } from "./use-new-note-folder-dialog.js";

describe("useNewNoteFolderDialog", () => {
  it("is closed until a dialog is opened", () => {
    const { result } = renderHook(() => useNewNoteFolderDialog());

    expect(result.current.dialog).toBeNull();
  });

  it("opens with no section owner from the global New folder action", () => {
    const { result } = renderHook(() => useNewNoteFolderDialog());

    act(() => {
      result.current.open();
    });

    expect(result.current.dialog).toEqual({ sectionOwner: null });
  });

  it("opens for the section that was chosen", () => {
    const { result } = renderHook(() => useNewNoteFolderDialog());

    act(() => {
      result.current.openIn("family-1");
    });

    expect(result.current.dialog).toEqual({ sectionOwner: "family-1" });
  });

  it("closes the dialog", () => {
    const { result } = renderHook(() => useNewNoteFolderDialog());
    act(() => {
      result.current.openIn("personal");
    });

    act(() => {
      result.current.close();
    });

    expect(result.current.dialog).toBeNull();
  });
});
