// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listFolderSchema } from "./list-folder-schema.js";

export const listFolderListSchema = z.object({
  items: z.array(listFolderSchema),
});
