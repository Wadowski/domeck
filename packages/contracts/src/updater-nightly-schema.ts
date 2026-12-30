// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { systemUpdateNightlySchema } from "./system-update-nightly-schema.js";

export const updaterNightlySchema = systemUpdateNightlySchema.extend({
  channel: z.literal("candidate").optional(),
});
