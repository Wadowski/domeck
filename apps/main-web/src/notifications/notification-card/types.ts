// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { Notice } from "@offgrid/contracts";
import type { CalendarEventDetails } from "../../calendar-events/event-details/types.js";
import type { NotificationTextValues } from "../types.js";

export type NotificationCardDensity = "compact" | "full";

export type NotificationCardProps = {
  readonly notice: Notice;
  readonly density: NotificationCardDensity;
  readonly onOpen: (notice: Notice) => void;
  readonly onMarkRead: (noticeId: Notice["id"]) => void;
};

export type NoticeIconName =
  "key" | "encrypted" | "calendar_clock" | "share" | "alternate_email" | "restaurant" | "skillet";

export type NoticeCopy = {
  readonly titleId: ParseKeys;
  readonly bodyId: ParseKeys;
  readonly iconName: NoticeIconName;
  readonly actionId?: ParseKeys;
  readonly fallbackTitleId?: ParseKeys;
  readonly namesEvent?: true;
};

export type NoticeEventState =
  | { readonly status: "none" | "loading" | "failed" | "unavailable" }
  | { readonly status: "ready"; readonly event: CalendarEventDetails; readonly timeZone: string };

export type NoticeCardText = {
  readonly titleId: ParseKeys;
  readonly titleValues: NotificationTextValues | undefined;
  readonly bodyId: ParseKeys;
  readonly actionId: ParseKeys | undefined;
};

export type EventDayWord = "today" | "tomorrow" | "yesterday" | "date";
