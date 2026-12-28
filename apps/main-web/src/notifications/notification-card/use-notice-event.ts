// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { useCalendarEvent } from "../../calendar-events/event-details/use-calendar-event.js";
import { noticeEventStateForId } from "./notice-event-state-for-id.js";
import { readViewerTimeZone } from "./read-viewer-time-zone.js";
import type { NoticeEventState } from "./types.js";

export const useNoticeEvent = (eventId: string | undefined): NoticeEventState => {
  const { status, event } = useCalendarEvent(eventId);
  const [timeZone, setTimeZone] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (eventId === undefined) {
      return;
    }
    let current = true;
    readViewerTimeZone().then((zone) => {
      if (current) {
        setTimeZone(zone);
      }
    });
    return () => {
      current = false;
    };
  }, [eventId]);

  if (status === "notFound") {
    return { status: "unavailable" };
  }
  if (status === "failed") {
    return { status: "failed" };
  }
  if (status !== "ready" || event === undefined || timeZone === undefined) {
    return noticeEventStateForId(eventId);
  }
  return { status: "ready", event, timeZone };
};
