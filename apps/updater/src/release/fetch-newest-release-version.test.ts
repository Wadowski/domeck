// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { fetchNewestReleaseVersion } from "./fetch-newest-release-version.js";

const listing = (releases: readonly { tag_name: string; draft: boolean }[]) =>
  fetchNewestReleaseVersion(
    async () => new Response(JSON.stringify(releases), { status: 200 }),
    "owner/name",
    "https://api.github.com",
  );

describe("fetchNewestReleaseVersion", () => {
  it("picks the highest version, pre-releases included, and skips drafts and other tags", async () => {
    const newest = await listing([
      { tag_name: "v1.2.1", draft: false },
      { tag_name: "v1.3.0-rc.2", draft: false },
      { tag_name: "v2.0.0", draft: true },
      { tag_name: "nightly", draft: false },
    ]);

    expect(newest).toBe("1.3.0-rc.2");
  });

  it("fails when no release carries a version tag", async () => {
    await expect(listing([{ tag_name: "nightly", draft: false }])).rejects.toThrow(
      "release list has no release version",
    );
  });
});
