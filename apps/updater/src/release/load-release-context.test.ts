// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createSilentLogger } from "../../test/silent-logger.js";
import {
  fakeReleaseSource,
  RELEASE_REPOSITORY,
  releaseManifestFixture,
} from "../../test/fake-release-source.js";
import { createRunLock } from "../run/create-run-lock.js";
import type { UpdateStatus, UpdaterServices } from "../types.js";
import { loadReleaseContext } from "./load-release-context.js";

const manifest = releaseManifestFixture();

const unusedRunApply = async (): Promise<UpdateStatus> => {
  throw new Error("runApply is not used by loadReleaseContext");
};

const buildServices = (
  overrides: Partial<Pick<UpdaterServices, "currentVersion" | "httpFetch">>,
): UpdaterServices => ({
  apiToken: "updater-test-token-value",
  statusFile: "unused/status.json",
  releaseRepository: RELEASE_REPOSITORY,
  releaseApiBaseUrl: "https://api.github.com",
  runLock: createRunLock(),
  httpFetch: fakeReleaseSource(),
  logger: createSilentLogger(),
  currentVersion: async () => "1.2.3",
  runApply: unusedRunApply,
  ...overrides,
});

describe("loadReleaseContext", () => {
  it("returns the running version and the latest release manifest", async () => {
    const context = await loadReleaseContext(buildServices({}), null);

    expect(context).toEqual({ ok: true, currentVersion: "1.2.3", manifest });
  });

  it("refuses with 503 and does not read the release source when the running version is unknown", async () => {
    let releaseSourceRead = false;
    const services = buildServices({
      currentVersion: async () => {
        throw new Error("no server image label");
      },
      httpFetch: async () => {
        releaseSourceRead = true;
        throw new Error("release source must not be read");
      },
    });

    const context = await loadReleaseContext(services, null);

    expect(context).toEqual({
      ok: false,
      statusCode: 503,
      error: "current_version_unknown",
    });
    expect(releaseSourceRead).toBe(false);
  });

  it("refuses with 502 when the release source cannot be read", async () => {
    const services = buildServices({
      httpFetch: async () => {
        throw new Error("offline");
      },
    });

    const context = await loadReleaseContext(services, null);

    expect(context).toEqual({
      ok: false,
      statusCode: 502,
      error: "release_source_unreachable",
    });
  });

  it("refuses with 502 when the manifest version is not the requested version", async () => {
    const context = await loadReleaseContext(buildServices({}), "1.2.5");

    expect(context).toEqual({
      ok: false,
      statusCode: 502,
      error: "release_source_unreachable",
    });
  });
});

describe("loadReleaseContext channels", () => {
  const listed = (version: string): UpdaterServices["httpFetch"] => {
    const source = fakeReleaseSource();
    return async (url, init) =>
      url.includes("/releases?")
        ? new Response(JSON.stringify([{ tag_name: `v${version}`, draft: false }]))
        : source(url, init);
  };

  it("takes the version from the release list on the candidate channel", async () => {
    const services = buildServices({ httpFetch: listed(manifest.version) });

    const context = await loadReleaseContext(services, null, "candidate");

    expect(context).toEqual({ ok: true, currentVersion: "1.2.3", manifest });
  });

  it("fails when the listed candidate cannot be read", async () => {
    const services = buildServices({ httpFetch: listed("9.0.0-rc.1") });

    const context = await loadReleaseContext(services, null, "candidate");

    expect(context).toMatchObject({ ok: false, error: "release_source_unreachable" });
  });
});

describe("loadReleaseContext stable channel", () => {
  it("refuses a pre-release published as the latest release", async () => {
    const services = buildServices({
      httpFetch: fakeReleaseSource(releaseManifestFixture("1.3.0-rc.1")),
    });

    const context = await loadReleaseContext(services, null);

    expect(context).toMatchObject({ ok: false, error: "release_source_unreachable" });
  });
});
