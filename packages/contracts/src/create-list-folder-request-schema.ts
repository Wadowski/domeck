// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listFolderIdSchema } from "./list-folder-id-schema.js";
import { listScopeSchema } from "./list-scope-schema.js";
import { nameSchema } from "./name-schema.js";

export const createListFolderRequestSchema = z.strictObject({
  scope: listScopeSchema,
  parentId: listFolderIdSchema.nullable().default(null),
  name: nameSchema,
});
