// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReleaseChannel } from "@offgrid/contracts";
import type { ReleaseManifest, UpdaterServices } from "../types.js";
import { ReleaseSourceError } from "./errors/release-source-error.js";
import { fetchNewestReleaseVersion } from "./fetch-newest-release-version.js";
import { fetchReleaseManifest } from "./fetch-release-manifest.js";

export const loadChannelManifest = async (
  services: UpdaterServices,
  requestedVersion: string | null,
  channel: ReleaseChannel,
): Promise<ReleaseManifest> => {
  const { httpFetch, releaseRepository, releaseApiBaseUrl } = services;
  const version =
    requestedVersion === null && channel === "candidate"
      ? await fetchNewestReleaseVersion(httpFetch, releaseRepository, releaseApiBaseUrl)
      : requestedVersion;
  const manifest = await fetchReleaseManifest(
    httpFetch,
    releaseRepository,
    releaseApiBaseUrl,
    version,
  );
  if (version === null && manifest.version.includes("-")) {
    throw new ReleaseSourceError("the stable release is a pre-release");
  }
  return manifest;
};
