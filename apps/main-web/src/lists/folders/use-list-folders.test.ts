// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { useListFolders } from "./use-list-folders.js";

vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: { listListFolders: vi.fn() },
}));

const folder = { id: "d1", name: "Pantry", ownerFamilyId: null, parentId: null, listCount: 2 };

describe("useListFolders", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.listListFolders).mockReset();
  });

  it("loads the live folders and reports ready", async () => {
    vi.mocked(webListsClient.listListFolders).mockResolvedValue({ items: [folder] } as never);

    const { result } = renderHook(() => useListFolders());

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.folders).toEqual([folder]);
    expect(webListsClient.listListFolders).toHaveBeenCalledWith();
  });

  it("reports failed when the folders cannot load", async () => {
    vi.mocked(webListsClient.listListFolders).mockRejectedValueOnce(new Error("offline"));

    const { result } = renderHook(() => useListFolders());

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.folders).toEqual([]);
  });

  it("loads again when refreshed", async () => {
    vi.mocked(webListsClient.listListFolders)
      .mockResolvedValueOnce({ items: [] } as never)
      .mockResolvedValueOnce({ items: [folder] } as never);
    const { result } = renderHook(() => useListFolders());
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await result.current.refresh();

    await waitFor(() => expect(result.current.folders).toEqual([folder]));
  });
});
