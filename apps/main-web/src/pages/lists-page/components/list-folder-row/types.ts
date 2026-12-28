// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolder } from "../../../../lists/types.js";

export type ListFolderRowProps = {
  readonly folder: ListFolder;
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly canAddSubfolder: boolean;
};
