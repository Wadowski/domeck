// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listReleaseVersions } from "./list-release-versions.js";
import type { ReleaseResponse } from "./types.js";

export const releaseListResponse = async (directory: string): Promise<ReleaseResponse> => ({
  status: 200,
  contentType: "application/json",
  body: JSON.stringify(
    (await listReleaseVersions(directory)).map((version) => ({
      tag_name: `v${version}`,
      draft: false,
    })),
  ),
});
