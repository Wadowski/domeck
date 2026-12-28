// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { eventNoticeTitle } from "./event-notice-title.js";
import { genericNoticeCardText } from "./generic-notice-card-text.js";
import type { Notice } from "@offgrid/contracts";
import type { NoticeCardText, NoticeCopy, NoticeEventState } from "./types.js";

export const noticeCardText = (
  now: Date,
  notice: Notice,
  copy: NoticeCopy,
  state: NoticeEventState,
): NoticeCardText => {
  if (state.status === "ready") {
    const title = eventNoticeTitle(now, state.event, state.timeZone);
    return {
      titleId: title.textId,
      titleValues: title.values,
      bodyId: copy.bodyId,
      actionId: copy.actionId,
    };
  }
  if (state.status === "unavailable") {
    return {
      titleId: copy.titleId,
      titleValues: undefined,
      bodyId: "notifications.eventUnavailable",
      actionId: undefined,
    };
  }
  return genericNoticeCardText(notice, copy);
};
