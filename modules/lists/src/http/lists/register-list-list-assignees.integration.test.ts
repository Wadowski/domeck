// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { createListItem } from "../../application/create-list-item.js";
import { createList } from "../../application/create-list.js";
import { removeListShare } from "../../application/shares/remove-list-share.js";
import { shareList } from "../../application/shares/share-list.js";
import { trashListItem } from "../../application/trash-list-item.js";
import { trashList } from "../../application/trash-list.js";
import { updateListItem } from "../../application/update-list-item.js";
import type { ListCalendarPorts, ListsRouteContext } from "../../types.js";
import { registerListsRoutes } from "../register-lists-routes.js";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

describe("GET /lists/:id/assignees route", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  let app: FastifyInstance;
  const owner = randomUUID();
  const viewer = randomUUID();
  const editor = randomUUID();
  const removed = randomUUID();
  const disabled = randomUUID();
  const trashedOnly = randomUUID();
  const stranger = randomUUID();
  const ownerActor = { userId: owner, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
    app = Fastify();
    await app.register(async (api) =>
      registerListsRoutes(api, {
        db: db.db,
        logger: logger as unknown as Logger,
        currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
        currentFamilyId: () => null,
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
    logger.error.mockClear();
    await seedUserDirectory(db.admin, owner, "Owner");
    await seedUserDirectory(db.admin, viewer, "Viewer");
    await seedUserDirectory(db.admin, editor, "Editor");
    await seedUserDirectory(db.admin, removed, "Removed");
    await seedUserDirectory(db.admin, disabled, "Disabled");
    await seedUserDirectory(db.admin, trashedOnly, "Trashed");
    await seedUserDirectory(db.admin, stranger, "Stranger");
  });

  const assignedItem = async (listId: string, text: string, assigneeUserId: string) => {
    const created = await createListItem(db.db, ownerActor, listId, { text });
    if (created.outcome !== "found") {
      throw new Error(`${text} was not created`);
    }
    const assigned = await updateListItem(db.db, ownerActor, created.value.id, {
      expectedVersion: 1,
      assigneeUserId,
    });
    if (assigned.outcome !== "found") {
      throw new Error(`${text} was not assigned`);
    }
    return created.value.id;
  };

  const createSharedList = async (): Promise<string> => {
    const list = await createList(
      db.db,
      ownerActor,
      { ownerUserId: owner, ownerFamilyId: null },
      { scope: "personal", title: "Groceries", listType: "shopping" },
    );
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: viewer, accessType: "view" });
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: editor, accessType: "edit" });
    await shareList(db.db, ownerActor, list.id, {
      sharedWithUserId: removed,
      accessType: "view",
    });
    await shareList(db.db, ownerActor, list.id, {
      sharedWithUserId: disabled,
      accessType: "edit",
    });
    await shareList(db.db, ownerActor, list.id, {
      sharedWithUserId: trashedOnly,
      accessType: "view",
    });
    return list.id;
  };

  const seedAssignments = async (listId: string): Promise<void> => {
    await assignedItem(listId, "Milk", viewer);
    await assignedItem(listId, "Eggs", editor);
    await assignedItem(listId, "Jam", owner);
    await assignedItem(listId, "Bread", removed);
    await assignedItem(listId, "Tea", disabled);
    const rice = await assignedItem(listId, "Rice", trashedOnly);
    await trashListItem(db.db, ownerActor, rice);
    await assignedItem(listId, "Soup", owner);
    await removeListShare(db.db, ownerActor, listId, removed);
    await db.admin.query("UPDATE lists.user_directory SET active = false WHERE user_id = $1", [
      disabled,
    ]);
  };

  const get = (listId: string, userId?: string) =>
    app.inject({
      method: "GET",
      url: `/lists/${listId}/assignees`,
      headers: userId === undefined ? {} : { "x-user-id": userId },
    });

  it("shows a view sharee the names of the active people assigned to live items", async () => {
    const listId = await createSharedList();
    await seedAssignments(listId);

    const response = await get(listId, viewer);

    expect(response.statusCode).toBe(200);
    const body = response.json<{ users: { userId: string; displayName: string }[] }>();
    expect(body.users.map((user) => user.userId).sort()).toEqual([viewer, editor, owner].sort());
    expect(body.users.find((user) => user.userId === viewer)).toEqual({
      userId: viewer,
      displayName: "Viewer",
    });
  });

  it("shows an edit sharee the same names as a view sharee", async () => {
    const listId = await createSharedList();
    await seedAssignments(listId);

    const asEditor = (await get(listId, editor)).json<{ users: { userId: string }[] }>();
    const asViewer = (await get(listId, viewer)).json<{ users: { userId: string }[] }>();

    expect(asEditor).toEqual(asViewer);
  });

  it("returns no email address, only the id and display name of each person", async () => {
    const listId = await createSharedList();
    await seedAssignments(listId);

    const response = await get(listId, viewer);

    expect(response.body).not.toContain("@");
    for (const user of response.json<{ users: Record<string, unknown>[] }>().users) {
      expect(Object.keys(user).sort()).toEqual(["displayName", "userId"]);
    }
  });

  it("answers a stranger with not-found", async () => {
    const listId = await createSharedList();
    await seedAssignments(listId);

    const response = await get(listId, stranger);

    expect(response.statusCode).toBe(404);
    expect(response.body).not.toContain("Viewer");
  });

  it("answers a trashed list with not-found", async () => {
    const listId = await createSharedList();
    await seedAssignments(listId);
    await trashList(db.db, ownerActor, listId);

    expect((await get(listId, viewer)).statusCode).toBe(404);
  });
});
