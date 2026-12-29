// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fetchNewestReleaseVersion } from "./fetch-newest-release-version.js";
import { fetchReleaseManifest } from "./fetch-release-manifest.js";
import type { ReleaseChannel } from "@offgrid/contracts";
import type { ReleaseContext, ReleaseContextFailure, UpdaterServices } from "../types.js";

export const loadReleaseContext = async (
  services: UpdaterServices,
  requestedVersion: string | null,
  channel: ReleaseChannel = "stable",
): Promise<ReleaseContext | ReleaseContextFailure> => {
  const currentVersion = await services.currentVersion().catch(() => null);
  if (currentVersion === null) {
    services.logger.error("current version could not be read");
    return { ok: false, statusCode: 503, error: "current_version_unknown" };
  }
  const loadManifest = async () => {
    const { httpFetch, releaseRepository, releaseApiBaseUrl } = services;
    const version =
      requestedVersion === null && channel === "candidate"
        ? await fetchNewestReleaseVersion(httpFetch, releaseRepository, releaseApiBaseUrl)
        : requestedVersion;
    return fetchReleaseManifest(httpFetch, releaseRepository, releaseApiBaseUrl, version);
  };
  const manifest = await loadManifest().catch(() => null);
  if (manifest === null) {
    services.logger.error("release manifest could not be read");
    return { ok: false, statusCode: 502, error: "release_source_unreachable" };
  }
  return { ok: true, currentVersion, manifest };
};
