// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { FOLDER_NAME_TAKEN_CODE } from "./constants.js";
import type { ListFolderRestoreFailureTextId } from "./types.js";

export const toRestoreFolderFailureTextId = (error: unknown): ListFolderRestoreFailureTextId =>
  error instanceof ApiError && error.code === FOLDER_NAME_TAKEN_CODE
    ? "lists.folders.trash.nameTaken"
    : "lists.folders.trash.failed";
