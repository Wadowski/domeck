// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { useListDetail } from "./use-list-detail.js";

vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: { getList: vi.fn() },
}));

const listWithFolder = (folderId: string | null) =>
  ({ id: "l1", title: "Books", version: 2, folderId }) as never;

describe("useListDetail", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.getList).mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reads the folder a list was moved into when the lists change", async () => {
    vi.mocked(webListsClient.getList)
      .mockResolvedValueOnce(listWithFolder(null))
      .mockResolvedValueOnce(listWithFolder("f2"));
    const { result } = renderHook(() => useListDetail("l1"));
    await waitFor(() => expect(result.current.resource.status).toBe("ready"));

    await act(async () => {
      notifyListsChanged();
    });

    await waitFor(() => {
      expect(result.current.resource).toEqual({
        status: "ready",
        list: listWithFolder("f2"),
      });
    });
  });

  it("keeps the list on screen when the quiet refresh fails", async () => {
    vi.mocked(webListsClient.getList)
      .mockResolvedValueOnce(listWithFolder(null))
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useListDetail("l1"));
    await waitFor(() => expect(result.current.resource.status).toBe("ready"));

    await act(async () => {
      notifyListsChanged();
    });

    await waitFor(() => expect(webListsClient.getList).toHaveBeenCalledTimes(2));
    expect(result.current.resource).toEqual({ status: "ready", list: listWithFolder(null) });
  });
});
