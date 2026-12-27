// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { useSession } from "../../session/use-session.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { useListAssignees } from "./use-list-assignees.js";

vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: { listListMentionables: vi.fn(), listListAssignees: vi.fn() },
}));
vi.mock("../../families/list-family-members.js", () => ({ listFamilyMembers: vi.fn() }));
vi.mock("../../session/use-session.js", () => ({ useSession: vi.fn() }));

const ANNA = { value: "anna", label: "Anna" };
const BEN = { userId: "ben", displayName: "Ben" } as never;
const CARA = { userId: "cara", displayName: "Cara" } as never;

const signedInAsAnna = {
  status: "signedIn",
  user: { id: "anna", displayName: "Anna" },
  families: [],
  activeFamilyId: null,
};

const forbidden = () => new ApiError(403, "FORBIDDEN", "Not allowed.");

describe("useListAssignees", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReturnValue(signedInAsAnna as never);
    vi.mocked(webListsClient.listListMentionables).mockReset().mockResolvedValue({ users: [] });
    vi.mocked(webListsClient.listListAssignees).mockReset().mockResolvedValue({ users: [] });
    vi.mocked(listFamilyMembers)
      .mockReset()
      .mockResolvedValue([{ userId: "dan", displayName: "Dan" }] as never);
  });

  it("offers the caller and the people the list can be shared with", async () => {
    vi.mocked(webListsClient.listListMentionables).mockResolvedValue({ users: [BEN] });

    const { result } = renderHook(() => useListAssignees("l1", null, []));

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "ben", label: "Ben" }]));
    expect(listFamilyMembers).not.toHaveBeenCalled();
  });

  it("offers the caller alone while the people are still loading", () => {
    vi.mocked(webListsClient.listListMentionables).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useListAssignees("l1", null, []));

    expect(result.current).toEqual([ANNA]);
  });

  it("falls back to the family members only when the audience cannot be read", async () => {
    vi.mocked(webListsClient.listListMentionables).mockRejectedValue(new TypeError("offline"));

    const { result } = renderHook(() => useListAssignees("l1", "f1", []));

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "dan", label: "Dan" }]));
    expect(listFamilyMembers).toHaveBeenCalledWith("f1");
  });

  it("offers no family members to a view sharee, who is refused the audience", async () => {
    vi.mocked(webListsClient.listListMentionables).mockRejectedValue(forbidden());
    vi.mocked(webListsClient.listListAssignees).mockResolvedValue({ users: [CARA] });

    const { result } = renderHook(() => useListAssignees("l1", "f1", ["cara"]));

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "cara", label: "Cara" }]));
    expect(listFamilyMembers).not.toHaveBeenCalled();
  });

  it("keeps the caller and the assignee names when the audience read fails", async () => {
    vi.mocked(webListsClient.listListMentionables).mockRejectedValue(new TypeError("offline"));
    vi.mocked(listFamilyMembers).mockRejectedValue(new TypeError("offline"));
    vi.mocked(webListsClient.listListAssignees).mockResolvedValue({ users: [CARA] });

    const { result } = renderHook(() => useListAssignees("l1", "f1", ["cara"]));

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "cara", label: "Cara" }]));
  });

  it("loads the names again when the assignees of the items change", async () => {
    const { result, rerender } = renderHook(
      ({ assigneeUserIds }: { assigneeUserIds: string[] }) =>
        useListAssignees("l1", null, assigneeUserIds),
      { initialProps: { assigneeUserIds: [] as string[] } },
    );
    await waitFor(() => expect(webListsClient.listListAssignees).toHaveBeenCalledTimes(1));
    vi.mocked(webListsClient.listListAssignees).mockResolvedValue({ users: [CARA] });

    rerender({ assigneeUserIds: ["cara"] });

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "cara", label: "Cara" }]));
    expect(webListsClient.listListAssignees).toHaveBeenCalledTimes(2);
    expect(webListsClient.listListMentionables).toHaveBeenCalledTimes(1);
  });

  it("loads again when the lists change", async () => {
    const { result } = renderHook(() => useListAssignees("l1", null, []));
    await waitFor(() => expect(webListsClient.listListMentionables).toHaveBeenCalledTimes(1));
    vi.mocked(webListsClient.listListMentionables).mockResolvedValue({ users: [BEN] });

    act(() => notifyListsChanged());

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "ben", label: "Ben" }]));
  });
  it("hides the name of an assignee the list no longer returns", async () => {
    vi.mocked(webListsClient.listListMentionables).mockResolvedValue({ users: [BEN] });
    vi.mocked(webListsClient.listListAssignees).mockResolvedValue({ users: [] });

    const { result } = renderHook(() => useListAssignees("l1", null, ["ben"]));

    await waitFor(() => expect(webListsClient.listListAssignees).toHaveBeenCalled());
    await waitFor(() => expect(result.current).toEqual([ANNA]));
  });

  it("keeps the names when the assignee read fails", async () => {
    vi.mocked(webListsClient.listListMentionables).mockResolvedValue({ users: [BEN] });
    vi.mocked(webListsClient.listListAssignees).mockRejectedValue(new TypeError("offline"));

    const { result } = renderHook(() => useListAssignees("l1", null, ["ben"]));

    await waitFor(() => expect(result.current).toEqual([ANNA, { value: "ben", label: "Ben" }]));
  });
});
