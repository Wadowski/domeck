// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { compareReleaseVersions, RELEASE_VERSION_PATTERN } from "@offgrid/contracts";
import { RELEASE_LIST_PAGE_SIZE } from "../constants.js";
import type { HttpFetch } from "../types.js";
import { ReleaseSourceError } from "./errors/release-source-error.js";
import { fetchAllowingHosts } from "./fetch-allowing-hosts.js";
import { githubReleaseListSchema } from "./github-release-list-schema.js";

export const fetchNewestReleaseVersion = async (
  httpFetch: HttpFetch,
  repository: string,
  apiBaseUrl: string,
): Promise<string> => {
  const response = await fetchAllowingHosts(
    httpFetch,
    `${apiBaseUrl}/repos/${repository}/releases?per_page=${RELEASE_LIST_PAGE_SIZE}`,
    { accept: "application/vnd.github+json", "user-agent": "offgrid-updater" },
    [new URL(apiBaseUrl).hostname],
  );
  if (!response.ok) {
    throw new ReleaseSourceError("release list failed");
  }
  const parsed = githubReleaseListSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new ReleaseSourceError("release list does not match the expected shape");
  }
  const newest = parsed.data
    .filter((release) => !release.draft && release.tag_name.startsWith("v"))
    .map((release) => release.tag_name.slice(1))
    .filter((version) => RELEASE_VERSION_PATTERN.test(version))
    .sort(compareReleaseVersions)
    .at(-1);
  if (newest === undefined) {
    throw new ReleaseSourceError("release list has no release version");
  }
  return newest;
};
