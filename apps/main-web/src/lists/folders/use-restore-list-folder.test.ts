// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { useRestoreListFolder } from "./use-restore-list-folder.js";

const showToast = vi.fn();

vi.mock("../../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast, dismissToast: vi.fn() }),
}));
vi.mock("../notify-lists-changed.js", () => ({ notifyListsChanged: vi.fn() }));
vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: { restoreListFolder: vi.fn() },
}));

describe("useRestoreListFolder", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("restores the folder, tells the panes and shows the success toast", async () => {
    vi.mocked(webListsClient.restoreListFolder).mockResolvedValue({} as never);
    const { result } = renderHook(() => useRestoreListFolder());

    await act(async () => {
      await result.current.restore("d1");
    });

    expect(webListsClient.restoreListFolder).toHaveBeenCalledWith("d1");
    expect(result.current.status).toBe("idle");
    expect(notifyListsChanged).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "lists.folders.trash.restored",
    });
  });

  it("asks for a rename when a live sibling already has the name", async () => {
    vi.mocked(webListsClient.restoreListFolder).mockRejectedValue(
      new ApiError(409, "NAME_TAKEN", "taken"),
    );
    const { result } = renderHook(() => useRestoreListFolder());

    await act(async () => {
      await result.current.restore("d1");
    });

    expect(result.current.status).toBe("failed");
    expect(notifyListsChanged).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith({
      tone: "error",
      textId: "lists.folders.trash.nameTaken",
    });
  });

  it("shows the generic error toast for any other failure", async () => {
    vi.mocked(webListsClient.restoreListFolder).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useRestoreListFolder());

    await act(async () => {
      await result.current.restore("d1");
    });

    expect(result.current.status).toBe("failed");
    expect(showToast).toHaveBeenCalledWith({
      tone: "error",
      textId: "lists.folders.trash.failed",
    });
  });
});
