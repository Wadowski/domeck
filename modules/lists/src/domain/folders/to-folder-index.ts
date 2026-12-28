// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderRow } from "../../types.js";

export const toFolderIndex = (rows: readonly ListFolderRow[]): ReadonlyMap<string, ListFolderRow> =>
  new Map(rows.map((row) => [row.folderId, row] as const));
