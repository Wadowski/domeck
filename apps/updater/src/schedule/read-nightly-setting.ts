// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NIGHTLY_SETTING_UNREADABLE_MESSAGE } from "../constants.js";
import type { HttpFetch, NightlySetting } from "../types.js";
import { fetchNightlySetting } from "./fetch-nightly-setting.js";

export const readNightlySetting = async (
  serverUrl: string,
  apiToken: string,
  httpFetch: HttpFetch,
): Promise<NightlySetting> => {
  const setting = await fetchNightlySetting(serverUrl, apiToken, httpFetch);
  if (setting === undefined) {
    throw new Error(NIGHTLY_SETTING_UNREADABLE_MESSAGE);
  }
  return setting;
};
