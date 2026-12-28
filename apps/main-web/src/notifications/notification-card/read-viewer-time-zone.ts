// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { loadViewerTimeZone } from "./load-viewer-time-zone.js";

let pending: Promise<string> | undefined;

export const readViewerTimeZone = (): Promise<string> => {
  if (pending === undefined) {
    pending = loadViewerTimeZone().finally(() => {
      pending = undefined;
    });
  }
  return pending;
};
