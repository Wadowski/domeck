// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { rm } from "node:fs/promises";
import { join } from "node:path";
import { CANDIDATE_RELEASE_VERSION, RELEASES_FOLDER } from "../release-source/constants.js";
import { releaseSourceDirectory } from "../release-source/release-source-directory.js";

export const withdrawReleaseCandidate = (): Promise<void> =>
  rm(join(releaseSourceDirectory(), RELEASES_FOLDER, CANDIDATE_RELEASE_VERSION), {
    recursive: true,
    force: true,
  });
