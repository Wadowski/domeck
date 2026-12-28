// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { AsyncStatus } from "../../../../../../async-resource/types.js";
import type { ListFolder } from "../../../../../../lists/types.js";
import type { ListFolderDialogTarget } from "../../../../../../lists/folders/types.js";

export type ListsOwnerSectionProps = {
  readonly sectionKey: string;
  readonly view: string;
  readonly familyId: string | null;
  readonly ownerName: string;
  readonly heading: ReactNode;
  readonly icon: string;
  readonly allCount: number;
  readonly allTestId: string;
  readonly folders: readonly ListFolder[];
  readonly status: AsyncStatus;
  readonly selectedView: string;
  readonly onNewFolder: (target: ListFolderDialogTarget) => void;
  readonly onRetry: () => void;
};
