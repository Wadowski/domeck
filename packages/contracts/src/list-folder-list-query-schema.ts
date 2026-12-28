// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";

export const listFolderListQuerySchema = z.strictObject({
  trashed: noteBooleanQuerySchema.default(false),
});
