// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { customizeEnvironmentExample } from "./customize-environment-example.js";

describe("customizeEnvironmentExample", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("points ports, owner and repository at the fake release source and keeps other lines", () => {
    vi.stubEnv("DOMECK_DOCKER_GID", "999");
    const text = customizeEnvironmentExample(
      "DOMECK_VERSION=\nDOMECK_IMAGE_OWNER=wadowski\nDOMECK_WEB_PORT=8080\nDOMECK_DOCKER_GID=0\nTZ=UTC\n",
    );

    expect(text).toContain("DOMECK_VERSION=\n");
    expect(text).toContain("DOMECK_IMAGE_OWNER=domeck-e2e");
    expect(text).toContain("DOMECK_WEB_PORT=18080");
    expect(text).toContain("DOMECK_DOCKER_GID=999");
    expect(text).toContain("TZ=UTC");
  });
});
