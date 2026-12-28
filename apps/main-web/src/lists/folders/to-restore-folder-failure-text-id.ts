// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { DUPLICATE_FOLDER_NAME_STATUS } from "./constants.js";
import type { ListFolderRestoreFailureTextId } from "./types.js";

export const toRestoreFolderFailureTextId = (error: unknown): ListFolderRestoreFailureTextId =>
  error instanceof ApiError && error.status === DUPLICATE_FOLDER_NAME_STATUS
    ? "lists.folders.trash.nameTaken"
    : "lists.folders.trash.failed";
