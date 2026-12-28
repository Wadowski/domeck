// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOLDER_MAX_DEPTH } from "./constants.js";

export const isWithinFolderDepthLimit = (depth: number): boolean => depth <= FOLDER_MAX_DEPTH;
