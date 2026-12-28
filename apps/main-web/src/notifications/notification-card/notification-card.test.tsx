// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { calendarEventSchema, notificationSchema } from "@offgrid/contracts";
import type { Notice, NotificationType } from "@offgrid/contracts";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient } from "../../api/web-api-client.js";
import { notifyEventsChanged } from "../../calendar-events/notify-events-changed.js";
import { NotificationCard } from "./notification-card.js";

vi.mock("../../api/web-api-client.js", () => ({
  webCalendarClient: {
    getCalendarEvent: vi.fn(() => new Promise(() => {})),
    getTimeZone: vi.fn(async () => ({ timeZone: "UTC", isSet: false })),
  },
}));

const getCalendarEvent = vi.mocked(webCalendarClient.getCalendarEvent);
const getTimeZone = vi.mocked(webCalendarClient.getTimeZone);

const NOW = new Date("2026-11-19T10:03:00Z");

const notice = (overrides: Partial<Record<keyof Notice, unknown>> = {}): Notice =>
  notificationSchema.parse({
    id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    type: "event-invited",
    category: "calendar",
    data: { eventId: "3d2e1f00-8a7b-4c6d-9e5f-0a1b2c3d4e5f" },
    createdAt: "2026-11-19T10:00:00Z",
    readAt: null,
    ...overrides,
  });

const readNotice = (type: NotificationType = "event-invited") =>
  notice({ type, readAt: "2026-11-19T10:01:00Z" });

const renderCard = (
  subject: Notice,
  handlers: { onOpen?: () => void; onMarkRead?: () => void } = {},
  density: "compact" | "full" = "compact",
) => {
  const onOpen = handlers.onOpen ?? vi.fn();
  const onMarkRead = handlers.onMarkRead ?? vi.fn();
  const view = render(
    <NotificationCard notice={subject} density={density} onOpen={onOpen} onMarkRead={onMarkRead} />,
  );
  return { ...view, onOpen, onMarkRead };
};

describe("NotificationCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("names the card by its title, category, time and unread state", () => {
    renderCard(notice({ type: "password-changed", category: "account-security" }));

    const activator = screen.getByRole("button", { name: /Your password was changed/ });
    expect(activator).toHaveAccessibleName(/Account & security/);
    expect(activator).toHaveAccessibleName(/3m ago/);
    expect(activator).toHaveAccessibleName(/unread$/);
  });

  it("names the card by its title, category, time and read state once read", () => {
    renderCard(
      notice({
        type: "password-changed",
        category: "account-security",
        readAt: "2026-11-19T10:01:00Z",
      }),
    );

    const activator = screen.getByRole("button", { name: /Your password was changed/ });
    expect(activator).toHaveAccessibleName(/Account & security/);
    expect(activator).toHaveAccessibleName(/3m ago/);
    expect(activator).toHaveAccessibleName(/read$/);
    expect(activator).not.toHaveAccessibleName(/unread/);
  });

  it("keeps the body visible and part of the accessible name", () => {
    renderCard(notice({ type: "event-invited" }));

    const activator = screen.getByTestId("notification-card-activate");
    expect(activator).toHaveAccessibleName(/Open the event to see the details and respond\./);
  });

  it("names the author in the title of a note mention and offers Open note", () => {
    renderCard(
      notice({
        type: "note-mentioned",
        category: "notes",
        data: {
          noteId: "3d2e1f00-8a7b-4c6d-9e5f-0a1b2c3d4e5f",
          mentionedByUserId: "7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
          mentionedByDisplayName: "Anna",
        },
      }),
    );

    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
      "Anna mentioned you in a note",
    );
    expect(screen.getByRole("button", { name: "Open note" })).toBeInTheDocument();
  });

  it("falls back to a title without a name for a note mention with no author name", () => {
    renderCard(notice({ type: "note-mentioned", category: "notes", data: {} }));

    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
      "You were mentioned in a note",
    );
  });

  it("names the author in the title of a list mention", () => {
    renderCard(
      notice({
        type: "list-mentioned",
        category: "lists",
        data: {
          listId: "3d2e1f00-8a7b-4c6d-9e5f-0a1b2c3d4e5f",
          mentionedByUserId: "7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
          mentionedByDisplayName: "Anna",
        },
      }),
    );

    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
      "Anna mentioned you in a list",
    );
  });

  it.each([
    ["meal-reminder", "A planned meal is coming up."],
    ["meal-prep-reminder", "A prep step for a planned meal is due."],
  ] as const)("names the meal in the title of a %s and offers Open planner", (type, body) => {
    const title = `Dinner: ${"Slow cooked stew ".repeat(11)}`.slice(0, 200).trim();
    renderCard(notice({ type, category: "meals", data: { title } }));

    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(title);
    expect(screen.getByTestId("notification-card-body")).toHaveTextContent(body);
    expect(screen.getByRole("button", { name: "Open planner" })).toBeInTheDocument();
  });

  it.each([
    ["meal-reminder", "Meal reminder"],
    ["meal-prep-reminder", "Time to prepare"],
  ] as const)("falls back to a title without a name for a %s", (type, title) => {
    renderCard(notice({ type, category: "meals", data: {} }));

    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(title);
  });

  it("does not nest the View Event action inside the activator", () => {
    renderCard(notice({ type: "event-invited" }));

    expect(screen.getByTestId("notification-card-activate").querySelector("button")).toBeNull();
    expect(screen.getByRole("button", { name: "View Event" })).toBeInTheDocument();
  });

  it("shows the unread dot only for an unread notice", () => {
    const { unmount } = renderCard(notice());

    expect(screen.getByTestId("notification-card-unread-dot")).toBeInTheDocument();
    unmount();

    renderCard(readNotice());

    expect(screen.queryByTestId("notification-card-unread-dot")).not.toBeInTheDocument();
  });

  it.each([
    ["calendar", "Calendar"],
    ["meals", "Meals"],
    ["account-security", "Account & security"],
  ] as const)("labels a %s notice as %s", (category, label) => {
    renderCard(notice({ category }));

    expect(screen.getByTestId("notification-card-category")).toHaveTextContent(label);
  });

  it.each(["event-invited", "event-reminder"] as const)(
    "opens the event for %s without marking it read",
    (type) => {
      const subject = notice({ type });
      const { onOpen, onMarkRead } = renderCard(subject);

      fireEvent.click(screen.getByRole("button", { name: "View Event" }));

      expect(onOpen).toHaveBeenCalledWith(subject);
      expect(onMarkRead).not.toHaveBeenCalled();
    },
  );

  it.each(["password-changed", "recovery-code-regenerated"] as const)(
    "shows no action for %s",
    (type) => {
      renderCard(notice({ type }));

      expect(screen.queryByTestId("notification-card-action")).not.toBeInTheDocument();
    },
  );

  it("marks an unread notice read on click", () => {
    const subject = notice();
    const { onMarkRead } = renderCard(subject);

    fireEvent.click(screen.getByTestId("notification-card-activate"));

    expect(onMarkRead).toHaveBeenCalledTimes(1);
    expect(onMarkRead).toHaveBeenCalledWith(subject.id);
  });

  it("activates as a native button, so Enter and Space work without a key handler", () => {
    renderCard(notice());

    expect(screen.getByTestId("notification-card-activate").tagName).toBe("BUTTON");
    expect(screen.getByTestId("notification-card-activate")).toHaveAttribute("type", "button");
  });

  it("does not mark a read notice read on activation", () => {
    const { onMarkRead } = renderCard(readNotice());

    fireEvent.click(screen.getByTestId("notification-card-activate"));

    expect(onMarkRead).not.toHaveBeenCalled();
  });

  it("shows the relative time from the creation time", () => {
    renderCard(notice());

    expect(screen.getByTestId("notification-card-time")).toHaveTextContent("3m ago");
  });

  it.each(["compact", "full"] as const)("renders the same content at %s density", (density) => {
    renderCard(notice({ type: "event-reminder", category: "calendar" }), {}, density);

    expect(screen.getByTestId("notification-card")).toHaveAttribute("data-density", density);
    expect(screen.getByTestId("notification-card-title")).toHaveTextContent("Event reminder");
    expect(screen.getByTestId("notification-card-body")).toHaveTextContent(
      "An event you set a reminder for is coming up.",
    );
    expect(screen.getByRole("button", { name: "View Event" })).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderCard(notice());

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});

const EVENT_ID = "3d2e1f00-8a7b-4c6d-9e5f-0a1b2c3d4e5f";

const timedEvent = (title: string, startsAt: string) =>
  calendarEventSchema.parse({
    id: EVENT_ID,
    calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    title,
    location: null,
    description: null,
    isAllDay: false,
    startsAt,
    endsAt: startsAt,
    startDate: null,
    endDate: null,
    readOnly: false,
  });

const allDayEvent = (title: string, startDate: string) =>
  calendarEventSchema.parse({
    id: EVENT_ID,
    calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
    title,
    location: null,
    description: null,
    isAllDay: true,
    startsAt: `${startDate}T00:00:00Z`,
    endsAt: `${startDate}T00:00:00Z`,
    startDate,
    endDate: startDate,
    readOnly: false,
  });

describe("NotificationCard for a notice that names its event", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    getCalendarEvent.mockReset();
    getTimeZone.mockReset();
    getTimeZone.mockResolvedValue({ timeZone: "UTC", isSet: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("names a reminder with its event and time", async () => {
    getCalendarEvent.mockResolvedValue(timedEvent("Dentist", "2026-11-19T14:30:00Z"));
    renderCard(notice({ type: "event-reminder" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
        "Dentist, today at 14:30",
      ),
    );
    expect(getCalendarEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("names an invitation with its event and day", async () => {
    getCalendarEvent.mockResolvedValue(timedEvent("Picnic", "2026-11-20T12:00:00Z"));
    renderCard(notice({ type: "event-invited" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
        "Picnic, tomorrow at 12:00",
      ),
    );
    expect(screen.getByRole("button", { name: "View Event" })).toBeInTheDocument();
  });

  it("names an all-day event by its day only", async () => {
    getCalendarEvent.mockResolvedValue(allDayEvent("Holiday", "2026-11-20"));
    renderCard(notice({ type: "event-invited" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent("Holiday, tomorrow"),
    );
  });

  it("shows the current name after the event changes", async () => {
    getCalendarEvent.mockResolvedValueOnce(timedEvent("Picnic", "2026-11-20T12:00:00Z"));
    getCalendarEvent.mockResolvedValueOnce(timedEvent("Barbecue", "2026-11-20T15:00:00Z"));
    renderCard(notice({ type: "event-invited" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent("Picnic"),
    );

    act(() => {
      notifyEventsChanged();
    });

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
        "Barbecue, tomorrow at 15:00",
      ),
    );
  });

  it("shows the generic title and no event details when the event is no longer available", async () => {
    getCalendarEvent.mockRejectedValue(new ApiError(404, "not_found", "Not found"));
    renderCard(notice({ type: "event-invited" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-body")).toHaveTextContent(
        "This event is no longer available.",
      ),
    );
    expect(screen.getByTestId("notification-card-title")).toHaveTextContent(
      "You were invited to an event",
    );
    expect(screen.queryByRole("button", { name: "View Event" })).not.toBeInTheDocument();
  });

  it("keeps the generic title and View Event when the event cannot be loaded", async () => {
    let failLoad: (error: ApiError) => void = () => undefined;
    getCalendarEvent.mockReturnValue(
      new Promise((_resolve, reject) => {
        failLoad = reject;
      }),
    );
    renderCard(notice({ type: "event-reminder" }));

    await waitFor(() => expect(getCalendarEvent).toHaveBeenCalled());
    await act(async () => {
      failLoad(new ApiError(500, "server_error", "Failed"));
    });
    expect(screen.getByTestId("notification-card-title")).toHaveTextContent("Event reminder");
    expect(screen.getByRole("button", { name: "View Event" })).toBeInTheDocument();
  });

  it.each(["meal-reminder", "password-changed"] as const)("makes no request for %s", (type) => {
    renderCard(notice({ type, category: type === "meal-reminder" ? "meals" : "account-security" }));

    expect(getCalendarEvent).not.toHaveBeenCalled();
  });

  it("has no axe violations with a named title", async () => {
    getCalendarEvent.mockResolvedValue(timedEvent("Dentist", "2026-11-19T14:30:00Z"));
    const { container } = renderCard(notice({ type: "event-reminder" }));

    await waitFor(() =>
      expect(screen.getByTestId("notification-card-title")).toHaveTextContent("Dentist"),
    );
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
