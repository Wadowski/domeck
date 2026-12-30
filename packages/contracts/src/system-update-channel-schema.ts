// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { releaseChannelSchema } from "./release-channel-schema.js";

export const systemUpdateChannelSchema = z.strictObject({
  channel: releaseChannelSchema,
});
