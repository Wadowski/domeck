// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { NotificationItem } from "./inbox-store/types.js";
import { useOpenNotice } from "./use-open-notice.js";

const EVENT_ID = "3d2e1f00-8a7b-4c6d-9e5f-0a1b2c3d4e5f";

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <MemoryRouter initialEntries={["/notifications"]}>{children}</MemoryRouter>
);

const open = async (notice: Pick<NotificationItem, "type" | "category" | "data">) => {
  const markRead = vi.fn().mockResolvedValue(undefined);
  const { result } = renderHook(
    () => ({ openNotice: useOpenNotice(markRead), location: useLocation() }),
    { wrapper },
  );

  await act(() =>
    result.current.openNotice({
      id: "notice-1",
      createdAt: "2026-11-19T10:00:00Z",
      readAt: null,
      ...notice,
    }),
  );

  expect(markRead).toHaveBeenCalledWith("notice-1");
  return `${result.current.location.pathname}${result.current.location.search}`;
};

describe("useOpenNotice", () => {
  it.each(["meal-reminder", "meal-prep-reminder"] as const)(
    "opens the planner on the planned date for a %s notice",
    async (type) => {
      const target = await open({
        type,
        category: "meals",
        data: { eventId: EVENT_ID, date: "2026-11-21" },
      });

      expect(target).toBe("/meals/planner?date=2026-11-21");
    },
  );

  it("opens the event for a calendar notice", async () => {
    const target = await open({
      type: "event-reminder",
      category: "calendar",
      data: { eventId: EVENT_ID },
    });

    expect(target).toContain(EVENT_ID);
  });
});
