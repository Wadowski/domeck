// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webCalendarClient } from "../../api/web-api-client.js";
import { browserTimeZone } from "../browser-time-zone.js";

let pending: Promise<string> | undefined;

const loadViewerTimeZone = (): Promise<string> =>
  webCalendarClient
    .getTimeZone()
    .then((response) => (response.isSet ? response.timeZone : browserTimeZone()))
    .catch(() => browserTimeZone());

export const readViewerTimeZone = (): Promise<string> => {
  if (pending === undefined) {
    pending = loadViewerTimeZone().finally(() => {
      pending = undefined;
    });
  }
  return pending;
};
