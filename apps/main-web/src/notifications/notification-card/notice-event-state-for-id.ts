// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoticeEventState } from "./types.js";

export const noticeEventStateForId = (eventId: string | undefined): NoticeEventState =>
  eventId === undefined ? { status: "none" } : { status: "loading" };
