// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@offgrid/access-control";
import type { ListRecord } from "../../types.js";
import { meetsAccess } from "./meets-access.js";

export const toViewerList = (list: ListRecord, level: AccessType | null): ListRecord => ({
  ...list,
  folderId: meetsAccess(level, "manage") ? list.folderId : null,
});
