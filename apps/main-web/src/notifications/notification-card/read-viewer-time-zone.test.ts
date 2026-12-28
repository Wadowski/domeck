// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient } from "../../api/web-api-client.js";
import { browserTimeZone } from "../browser-time-zone.js";
import { readViewerTimeZone } from "./read-viewer-time-zone.js";

vi.mock("../../api/web-api-client.js", () => ({
  webCalendarClient: { getTimeZone: vi.fn() },
}));

vi.mock("../browser-time-zone.js", () => ({
  browserTimeZone: vi.fn(() => "Europe/Berlin"),
}));

const getTimeZone = vi.mocked(webCalendarClient.getTimeZone);

describe("readViewerTimeZone", () => {
  beforeEach(() => {
    getTimeZone.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns the saved calendar zone when one is set", async () => {
    getTimeZone.mockResolvedValue({ timeZone: "Europe/Warsaw", isSet: true });

    await expect(readViewerTimeZone()).resolves.toBe("Europe/Warsaw");
  });

  it("returns the browser zone when no calendar zone is set", async () => {
    getTimeZone.mockResolvedValue({ timeZone: "UTC", isSet: false });

    await expect(readViewerTimeZone()).resolves.toBe(browserTimeZone());
  });

  it("returns the browser zone when the request fails", async () => {
    getTimeZone.mockRejectedValue(new Error("offline"));

    await expect(readViewerTimeZone()).resolves.toBe(browserTimeZone());
  });

  it("shares one request between concurrent callers", async () => {
    getTimeZone.mockResolvedValue({ timeZone: "Europe/Warsaw", isSet: true });

    const [first, second] = await Promise.all([readViewerTimeZone(), readViewerTimeZone()]);

    expect(first).toBe("Europe/Warsaw");
    expect(second).toBe("Europe/Warsaw");
    expect(getTimeZone).toHaveBeenCalledTimes(1);
  });
});
