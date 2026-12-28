// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { useEffect, useState } from "react";
import { webCalendarClient } from "../../api/web-api-client.js";
import { subscribeEventsChanged } from "../../calendar-events/subscribe-events-changed.js";
import { readViewerTimeZone } from "./read-viewer-time-zone.js";
import type { NoticeEventState } from "./types.js";

const stateForEventId = (eventId: string | undefined): NoticeEventState =>
  eventId === undefined ? { status: "none" } : { status: "loading" };

export const useNoticeEvent = (eventId: string | undefined): NoticeEventState => {
  const [state, setState] = useState<NoticeEventState>(() => stateForEventId(eventId));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setState(stateForEventId(eventId));
  }, [eventId]);

  useEffect(() => {
    if (eventId === undefined) {
      return;
    }
    let current = true;
    Promise.all([webCalendarClient.getCalendarEvent(eventId), readViewerTimeZone()])
      .then(([event, timeZone]) => {
        if (current) {
          setState({ status: "ready", event, timeZone });
        }
      })
      .catch((error: unknown) => {
        if (current) {
          setState({
            status: error instanceof ApiError && error.status === 404 ? "unavailable" : "failed",
          });
        }
      });
    return () => {
      current = false;
    };
  }, [eventId, attempt]);

  useEffect(() => subscribeEventsChanged(() => setAttempt((count) => count + 1)), []);

  return state;
};
