// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { ListFolderDialogTarget } from "../../../../lists/folders/types.js";
import type { ListFolder } from "../../../../lists/types.js";

export type CollectionsOwnerSectionProps = {
  readonly sectionKey: string;
  readonly heading: ReactNode;
  readonly view: string;
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly allCount: number;
  readonly allTestId: string;
  readonly folders: readonly ListFolder[];
  readonly onNewFolder: (target: ListFolderDialogTarget) => void;
};
