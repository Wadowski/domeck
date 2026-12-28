// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedFamilyMember } from "../../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../../test/types.js";
import type { ListCalendarPorts, ListsRouteContext } from "../../types.js";
import { registerListsRoutes } from "../register-lists-routes.js";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

describe("list folder routes", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  let app: FastifyInstance;
  const owner = randomUUID();
  const member = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();

  beforeAll(async () => {
    db = await startListsTestDatabase();
    app = Fastify();
    await app.register(async (api) =>
      registerListsRoutes(api, {
        db: db.db,
        logger: logger as unknown as Logger,
        currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
        currentFamilyId: (request) => request.headers["x-family-id"]?.toString() ?? null,
        calendarPorts: () => ({}) as unknown as ListCalendarPorts,
      } satisfies ListsRouteContext),
    );
    await app.ready();
  }, 120_000);

  afterAll(async () => {
    await app.close();
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, owner, true);
    await seedFamilyMember(db.admin, familyId, member, true);
  });

  const asOwner = { "x-user-id": owner };
  const asOwnerInFamily = { "x-user-id": owner, "x-family-id": familyId };

  const postFolder = (payload: unknown, headers = asOwner) =>
    app.inject({ method: "POST", url: "/list-folders", headers, payload });

  it("creates a personal folder and lists it", async () => {
    const created = await postFolder({ scope: "personal", parentId: null, name: "Recipes" });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ name: "Recipes", ownerUserId: owner, listCount: 0 });

    const listed = await app.inject({ method: "GET", url: "/list-folders", headers: asOwner });

    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toEqual({ items: [expect.objectContaining({ name: "Recipes" })] });
  });

  it("refuses a family folder when the request names no active family", async () => {
    const created = await postFolder({ scope: "family", parentId: null, name: "Home" });

    expect(created.statusCode).toBe(400);
  });

  it("creates a family folder that a member can rename", async () => {
    const created = await postFolder(
      { scope: "family", parentId: null, name: "Home" },
      asOwnerInFamily,
    );
    const folderId = created.json<{ id: string }>().id;

    const renamed = await app.inject({
      method: "PATCH",
      url: `/list-folders/${folderId}`,
      headers: { "x-user-id": member, "x-family-id": familyId },
      payload: { name: "Household" },
    });

    expect(created.statusCode).toBe(201);
    expect(renamed.statusCode).toBe(200);
    expect(renamed.json()).toMatchObject({ name: "Household", ownerFamilyId: familyId });
  });

  it("answers 409 NAME_TAKEN for a sibling name that differs only in case", async () => {
    await postFolder({ scope: "personal", parentId: null, name: "Recipes" });

    const duplicate = await postFolder({ scope: "personal", parentId: null, name: "recipes" });

    expect(duplicate.statusCode).toBe(409);
    expect(duplicate.json()).toMatchObject({ code: "NAME_TAKEN" });
  });

  it("answers 400 for a folder nested deeper than five levels", async () => {
    let parentId: string | null = null;
    for (let level = 1; level <= 5; level += 1) {
      const created = await postFolder({ scope: "personal", parentId, name: `Level ${level}` });
      parentId = created.json<{ id: string }>().id;
    }

    const tooDeep = await postFolder({ scope: "personal", parentId, name: "Too deep" });

    expect(tooDeep.statusCode).toBe(400);
  });

  it("answers 404 when a stranger renames a family folder", async () => {
    const created = await postFolder(
      { scope: "family", parentId: null, name: "Home" },
      asOwnerInFamily,
    );
    const folderId = created.json<{ id: string }>().id;

    const renamed = await app.inject({
      method: "PATCH",
      url: `/list-folders/${folderId}`,
      headers: { "x-user-id": stranger },
      payload: { name: "Mine" },
    });

    expect(renamed.statusCode).toBe(404);
  });

  it("answers 400 for a list request with an invalid trashed value", async () => {
    const listed = await app.inject({
      method: "GET",
      url: "/list-folders?trashed=maybe",
      headers: asOwner,
    });

    expect(listed.statusCode).toBe(400);
  });

  it("answers 401 without a signed-in user", async () => {
    const listed = await app.inject({ method: "GET", url: "/list-folders" });

    expect(listed.statusCode).toBe(401);
  });
});
