// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Dispatch } from "react";
import { listNotifications } from "../notifications-api.js";
import { toListOptions } from "./to-list-options.js";
import type { InboxAction, InboxFilters, InboxStatus } from "./types.js";

export const refreshInboxPage = async (
  dispatch: Dispatch<InboxAction>,
  filters: InboxFilters,
  isCurrent: () => boolean,
  currentStatus: () => InboxStatus,
): Promise<void> => {
  try {
    const page = await listNotifications(toListOptions(filters));
    if (isCurrent()) {
      dispatch({ type: "pageLoaded", page });
    }
  } catch {
    if (isCurrent() && currentStatus() === "loading") {
      dispatch({ type: "loadFailed" });
    }
  }
};
