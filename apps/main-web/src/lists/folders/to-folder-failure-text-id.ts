// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { FilesErrorTextId } from "../../files/types.js";
import { DUPLICATE_FOLDER_NAME_STATUS } from "./constants.js";

export const toFolderFailureTextId = (error: unknown): FilesErrorTextId =>
  error instanceof ApiError && error.status === DUPLICATE_FOLDER_NAME_STATUS
    ? "files.errors.nameTaken"
    : "files.errors.failed";
