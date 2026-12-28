// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { writeLocalStorageJson } from "../local-storage/write-local-storage-json.js";
import { COLLAPSED_SECTIONS_KEY } from "./constants.js";

export const writeCollapsedSections = (collapsed: ReadonlySet<string>): void => {
  writeLocalStorageJson(COLLAPSED_SECTIONS_KEY, [...collapsed]);
};
