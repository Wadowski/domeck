// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createSystemTestApp } from "../../../test/create-system-test-app.js";
import { startFakeUpdater } from "../../../test/start-fake-updater.js";
import { startSystemTestDatabase } from "../../../test/start-system-test-database.js";
import type { FakeUpdater, SystemTestDatabase } from "../../../test/types.js";
import { ADMIN_USER_ID, idleStatusReply, MEMBER_USER_ID } from "../../../test/update-fixtures.js";

const candidateCheck = {
  currentVersion: "1.2.3",
  latestVersion: "1.3.0-rc.1",
  updateAvailable: true,
  updateAllowed: true,
};

describe("PUT /api/system/update/channel", () => {
  let database: SystemTestDatabase;
  let updater: FakeUpdater;
  let app: FastifyInstance;

  beforeAll(async () => {
    database = await startSystemTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await database.stop();
  });

  beforeEach(async () => {
    await database.reset();
    updater = await startFakeUpdater();
    updater.respond("GET", "/status", { status: 200, body: idleStatusReply });
    app = await createSystemTestApp(database.db, {
      updater: updater.settings,
      adminUserIds: [ADMIN_USER_ID],
    });
  });

  afterEach(async () => {
    await app.close();
    await updater.stop();
  });

  const asUser = (method: "GET" | "POST" | "PUT", url: string, userId: string, payload?: object) =>
    app.inject({ method, url, headers: { "x-user-id": userId }, payload });

  const chooseCandidates = () =>
    asUser("PUT", "/api/system/update/channel", ADMIN_USER_ID, { channel: "candidate" });

  const check = () => asUser("POST", "/api/system/update/check", ADMIN_USER_ID);

  it("starts stable and asks the updater for candidates once chosen", async () => {
    const before = await asUser("GET", "/api/system/update", ADMIN_USER_ID);
    expect(before.json()).toMatchObject({ channel: "stable" });

    updater.respond("POST", "/check", {
      status: 200,
      body: { ...candidateCheck, channel: "candidate" },
    });
    expect((await chooseCandidates()).json()).toStrictEqual({ channel: "candidate" });
    const checked = await check();

    expect(checked.json()).toMatchObject({ latestVersion: "1.3.0-rc.1" });
    expect(updater.calls.find((call) => call.path === "/check")?.body).toStrictEqual({
      channel: "candidate",
    });
  });

  it("refuses the answer of an updater that does not know release candidates", async () => {
    updater.respond("POST", "/check", { status: 200, body: candidateCheck });
    await chooseCandidates();

    const checked = await check();

    expect(checked.statusCode).toBe(409);
    expect(checked.json()).toMatchObject({ code: "UPDATER_OUTDATED" });
  });

  it("refuses a signed-in user who is not an instance admin", async () => {
    const response = await asUser("PUT", "/api/system/update/channel", MEMBER_USER_ID, {
      channel: "candidate",
    });

    expect(response.statusCode).toBe(403);
  });

  it("rejects an unknown channel", async () => {
    const response = await asUser("PUT", "/api/system/update/channel", ADMIN_USER_ID, {
      channel: "nightly",
    });

    expect(response.statusCode).toBe(400);
  });
});
