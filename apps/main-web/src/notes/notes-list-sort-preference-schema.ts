// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListSortSchema } from "@domeck/contracts";
import { z } from "zod";

export const notesListSortValueSchema = noteListSortSchema.exclude(["due"]);

export const notesListSortPreferenceSchema = z.object({
  sort: notesListSortValueSchema,
});
