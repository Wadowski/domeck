// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFolder } from "../../../types.js";

export type RenameListFolderDialogProps = {
  readonly folder: ListFolder;
  readonly onClose: () => void;
};
