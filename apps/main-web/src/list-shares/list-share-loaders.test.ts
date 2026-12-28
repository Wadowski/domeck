// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../api/web-api-client.js";
import { subscribeListsChanged } from "../lists/subscribe-lists-changed.js";
import { LIST_SHARE_LOADERS } from "./list-share-loaders.js";

vi.mock("../api/web-api-client.js", () => ({
  webListsClient: {
    shareList: vi.fn(),
    updateListShare: vi.fn(),
    removeListShare: vi.fn(),
  },
}));

describe("LIST_SHARE_LOADERS", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.shareList)
      .mockReset()
      .mockResolvedValue({} as never);
    vi.mocked(webListsClient.updateListShare)
      .mockReset()
      .mockResolvedValue({} as never);
    vi.mocked(webListsClient.removeListShare)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it("tells the list screens when a share is removed", async () => {
    const changed = vi.fn();
    const unsubscribe = subscribeListsChanged(changed);

    await LIST_SHARE_LOADERS.removeShare("l1", "ben", undefined);

    expect(changed).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("tells the list screens when a share is added or changed", async () => {
    const changed = vi.fn();
    const unsubscribe = subscribeListsChanged(changed);

    await LIST_SHARE_LOADERS.shareResource("l1", "ben", "view", undefined);
    await LIST_SHARE_LOADERS.changeShare("l1", "ben", "edit", undefined);

    expect(changed).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("does not tell the list screens when the change fails", async () => {
    vi.mocked(webListsClient.removeListShare).mockRejectedValue(new Error("offline"));
    const changed = vi.fn();
    const unsubscribe = subscribeListsChanged(changed);

    await expect(LIST_SHARE_LOADERS.removeShare("l1", "ben", undefined)).rejects.toThrow();

    expect(changed).not.toHaveBeenCalled();
    unsubscribe();
  });
});
