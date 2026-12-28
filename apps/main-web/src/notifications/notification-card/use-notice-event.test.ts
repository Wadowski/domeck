// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { calendarEventSchema } from "@offgrid/contracts";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient } from "../../api/web-api-client.js";
import { notifyEventsChanged } from "../../calendar-events/notify-events-changed.js";
import { useNoticeEvent } from "./use-notice-event.js";

vi.mock("../../api/web-api-client.js", () => ({
  webCalendarClient: { getCalendarEvent: vi.fn(), getTimeZone: vi.fn() },
}));

const getCalendarEvent = vi.mocked(webCalendarClient.getCalendarEvent);
const getTimeZone = vi.mocked(webCalendarClient.getTimeZone);

const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";

const eventNamed = (title: string) =>
  calendarEventSchema.parse({
    id: EVENT_ID,
    calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    title,
    location: null,
    description: null,
    isAllDay: false,
    startsAt: "2026-11-20T12:00:00Z",
    endsAt: "2026-11-20T13:00:00Z",
    startDate: null,
    endDate: null,
    readOnly: false,
  });

describe("useNoticeEvent", () => {
  beforeEach(() => {
    getCalendarEvent.mockReset();
    getTimeZone.mockReset();
    getTimeZone.mockResolvedValue({ timeZone: "Europe/Warsaw", isSet: true });
  });

  it("makes no request when the notice names no event", () => {
    const { result } = renderHook(() => useNoticeEvent(undefined));

    expect(result.current).toEqual({ status: "none" });
    expect(getCalendarEvent).not.toHaveBeenCalled();
  });

  it("loads the event and the viewer's zone when it has an id", async () => {
    getCalendarEvent.mockResolvedValue(eventNamed("Picnic"));

    const { result } = renderHook(() => useNoticeEvent(EVENT_ID));

    expect(result.current).toEqual({ status: "loading" });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current).toEqual({
      status: "ready",
      event: expect.objectContaining({ title: "Picnic" }),
      timeZone: "Europe/Warsaw",
    });
    expect(getCalendarEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("reports unavailable when the event answers not found", async () => {
    getCalendarEvent.mockRejectedValue(new ApiError(404, "not_found", "Not found"));

    const { result } = renderHook(() => useNoticeEvent(EVENT_ID));

    await waitFor(() => expect(result.current.status).toBe("unavailable"));
  });

  it("reports failed for any other error", async () => {
    getCalendarEvent.mockRejectedValue(new ApiError(500, "server_error", "Failed"));

    const { result } = renderHook(() => useNoticeEvent(EVENT_ID));

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("loads the event again when the calendar changes and keeps the name meanwhile", async () => {
    getCalendarEvent.mockResolvedValueOnce(eventNamed("Picnic"));
    getCalendarEvent.mockResolvedValueOnce(eventNamed("Barbecue"));

    const { result } = renderHook(() => useNoticeEvent(EVENT_ID));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => {
      notifyEventsChanged();
    });

    await waitFor(() =>
      expect(result.current).toEqual(
        expect.objectContaining({ event: expect.objectContaining({ title: "Barbecue" }) }),
      ),
    );
    expect(getCalendarEvent).toHaveBeenCalledTimes(2);
  });
});
