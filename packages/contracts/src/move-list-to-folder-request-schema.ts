// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listFolderIdSchema } from "./list-folder-id-schema.js";

export const moveListToFolderRequestSchema = z.strictObject({
  folderId: listFolderIdSchema.nullable(),
});
