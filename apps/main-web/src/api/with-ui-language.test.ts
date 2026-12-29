// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import "../i18n/i18n.js";
import { withUiLanguage } from "./with-ui-language.js";

describe("withUiLanguage", () => {
  it("asks the server for the language the interface is shown in", () => {
    const request = withUiLanguage(undefined);

    expect(new Headers(request.headers).get("accept-language")).toBe("en");
  });

  it("keeps the headers and options of the request", () => {
    const request = withUiLanguage({ method: "POST", headers: { "x-request": "1" } });

    expect(request.method).toBe("POST");
    expect(new Headers(request.headers).get("x-request")).toBe("1");
  });
});
