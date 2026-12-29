// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  CANDIDATE_RELEASE_VERSION,
  MANIFEST_FILE_NAME,
  RELEASES_FOLDER,
} from "../release-source/constants.js";
import { readLatestVersion } from "../release-source/read-latest-version.js";
import { releaseSourceDirectory } from "../release-source/release-source-directory.js";

export const publishReleaseCandidate = async (): Promise<void> => {
  const releases = join(releaseSourceDirectory(), RELEASES_FOLDER);
  const latest = await readLatestVersion(releaseSourceDirectory());
  const manifest = JSON.parse(await readFile(join(releases, latest, MANIFEST_FILE_NAME), "utf8"));
  await mkdir(join(releases, CANDIDATE_RELEASE_VERSION), { recursive: true });
  await writeFile(
    join(releases, CANDIDATE_RELEASE_VERSION, MANIFEST_FILE_NAME),
    JSON.stringify({ ...manifest, version: CANDIDATE_RELEASE_VERSION }),
  );
};
