// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const githubReleaseListSchema = z.array(
  z.object({ tag_name: z.string(), draft: z.boolean() }),
);
