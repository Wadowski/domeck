// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReleaseChannel } from "@offgrid/contracts";
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Session } from "../factories/instance-admin.js";
import { bearerHeaders } from "./bearer-headers.js";
import { CHANNEL_PATH } from "./constants.js";

export const requestReleaseChannel = (
  api: APIRequestContext,
  session: Session,
  channel: ReleaseChannel,
): Promise<APIResponse> =>
  api.put(CHANNEL_PATH, {
    headers: bearerHeaders(session),
    data: { channel },
    failOnStatusCode: false,
  });
