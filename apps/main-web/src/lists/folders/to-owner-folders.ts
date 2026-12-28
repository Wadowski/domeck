// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolder } from "../types.js";

export const toOwnerFolders = (
  folders: readonly ListFolder[],
  familyId: string | null,
): ListFolder[] => folders.filter((folder) => folder.ownerFamilyId === familyId);
