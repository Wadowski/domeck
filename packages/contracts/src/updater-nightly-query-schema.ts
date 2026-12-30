// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const updaterNightlyQuerySchema = z.object({
  accepts: z.literal("candidate").optional(),
});
