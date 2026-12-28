// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { readLocalStorageJson } from "../local-storage/read-local-storage-json.js";
import {
  COLLAPSED_SECTIONS_KEY,
  MAX_COLLAPSED_SECTIONS,
  MAX_SECTION_KEY_LENGTH,
} from "./constants.js";

export const readCollapsedSections = (): ReadonlySet<string> =>
  new Set(
    readLocalStorageJson(
      COLLAPSED_SECTIONS_KEY,
      z.array(z.string().max(MAX_SECTION_KEY_LENGTH)).max(MAX_COLLAPSED_SECTIONS),
    ) ?? [],
  );
