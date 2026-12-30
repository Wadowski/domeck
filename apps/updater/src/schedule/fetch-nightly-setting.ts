// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { systemRoutes, updaterNightlyQuerySchema, updaterNightlySchema } from "@offgrid/contracts";
import { NIGHTLY_SETTING_TIMEOUT_MILLISECONDS } from "../constants.js";
import type { HttpFetch, NightlySetting } from "../types.js";

export const fetchNightlySetting = async (
  serverUrl: string,
  apiToken: string,
  httpFetch: HttpFetch,
): Promise<NightlySetting | undefined> => {
  try {
    const url = new URL(`/api${systemRoutes.updaterNightly}`, serverUrl);
    url.search = new URLSearchParams(
      updaterNightlyQuerySchema.required().parse({ accepts: "candidate" }),
    ).toString();
    const response = await httpFetch(url.toString(), {
      method: "GET",
      headers: { authorization: `Bearer ${apiToken}` },
      redirect: "error",
      signal: AbortSignal.timeout(NIGHTLY_SETTING_TIMEOUT_MILLISECONDS),
    });
    if (!response.ok) {
      return undefined;
    }
    const { enabled, channel = "stable" } = updaterNightlySchema.parse(await response.json());
    return { enabled, channel };
  } catch {
    return undefined;
  }
};
