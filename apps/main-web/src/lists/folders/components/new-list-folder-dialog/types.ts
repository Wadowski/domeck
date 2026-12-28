// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolderDialogTarget } from "../../types.js";

export type NewListFolderDialogProps = {
  readonly target: ListFolderDialogTarget;
  readonly onClose: () => void;
};
