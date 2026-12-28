// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Notice } from "@offgrid/contracts";
import type { NoticeCardText, NoticeCopy } from "./types.js";

export const genericNoticeCardText = (notice: Notice, copy: NoticeCopy): NoticeCardText => {
  const titleName = notice.data.mentionedByDisplayName ?? notice.data.title;
  const titleValues = titleName === undefined ? undefined : { name: titleName };
  const titleId =
    copy.fallbackTitleId !== undefined && titleValues === undefined
      ? copy.fallbackTitleId
      : copy.titleId;
  return { titleId, titleValues, bodyId: copy.bodyId, actionId: copy.actionId };
};
