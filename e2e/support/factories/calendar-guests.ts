// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { bearer } from "../family-sessions.js";
import type { Session } from "./instance-admin.js";

const CALENDARS = "/api/calendars";
const EVENTS = "/api/events";

export function createEventWithLocation(
  api: APIRequestContext,
  session: Session,
  calendarId: string,
  input: { title: string; startsAt: string; endsAt: string; location?: string },
): Promise<APIResponse> {
  return api.post(`${CALENDARS}/${calendarId}/events`, {
    headers: bearer(session),
    data: {
      title: input.title,
      isAllDay: false,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      location: input.location,
    },
    failOnStatusCode: false,
  });
}

export const removeGuest = (
  api: APIRequestContext,
  session: Session,
  eventId: string,
  guestUserId: string,
): Promise<APIResponse> =>
  api.delete(`${EVENTS}/${eventId}/guests/${guestUserId}`, {
    headers: bearer(session),
    failOnStatusCode: false,
  });

export function inviteGuest(
  api: APIRequestContext,
  session: Session,
  eventId: string,
  guestUserId: string,
): Promise<APIResponse> {
  return api.post(`${EVENTS}/${eventId}/guests`, {
    headers: bearer(session),
    data: { guestUserId },
    failOnStatusCode: false,
  });
}
