// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listFolderIdSchema } from "./list-folder-id-schema.js";
import { nameSchema } from "./name-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

export const listFolderSchema = z
  .strictObject({
    id: listFolderIdSchema,
    ...fileOwnerFieldsSchema,
    parentId: listFolderIdSchema.nullable(),
    name: nameSchema,
    listCount: z.number().int().min(0),
    createdAt: timestampSchema,
    updatedAt: timestampSchema,
    deletedAt: timestampSchema.nullable(),
  })
  .refine(
    (folder) => hasExactlyOneOwner(folder.ownerUserId, folder.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
