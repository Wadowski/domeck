// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type { ListFolderRecord, ListOwner, ListsActor } from "../../types.js";
import { createList } from "../create-list.js";
import { createListFolder } from "./create-list-folder.js";
import { renameListFolder } from "./rename-list-folder.js";
import { restoreListFolder } from "./restore-list-folder.js";
import { trashListFolder } from "./trash-list-folder.js";

describe("trashListFolder and restoreListFolder", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const ownerActor: ListsActor = { userId: owner, familyId: null };
  const strangerActor: ListsActor = { userId: stranger, familyId: null };
  const personal: ListOwner = { ownerUserId: owner, ownerFamilyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, owner, true);
  });

  const folderNamed = async (
    name: string,
    parentId: string | null = null,
  ): Promise<ListFolderRecord> => {
    const outcome = await createListFolder(db.db, ownerActor, personal, {
      scope: "personal",
      parentId,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value;
  };

  const listIn = (folderId: string | null, title: string) =>
    createList(db.db, ownerActor, personal, {
      scope: "personal",
      title,
      listType: "general",
      folderId,
    });

  const folderRow = async (folderId: string) => {
    const { rows } = await db.admin.query<{ deleted_at: Date | null }>(
      "SELECT deleted_at FROM lists.folder WHERE folder_id = $1",
      [folderId],
    );
    return rows[0];
  };

  const listRow = async (listId: string) => {
    const { rows } = await db.admin.query<{ folder_trashed_at: Date | null; version: number }>(
      "SELECT folder_trashed_at, version FROM lists.list WHERE list_id = $1",
      [listId],
    );
    return rows[0];
  };

  const updatedPayloadsFor = async (listId: string) =>
    (await readOutboxEvents(db.admin, "list-updated-v1"))
      .map((event) => event.payload as { listId: string; deletedAt: string | null })
      .filter((payload) => payload.listId === listId);

  it("marks only the trashed folder itself", async () => {
    const root = await folderNamed("Recipes");
    const child = await folderNamed("Desserts", root.id);

    await expect(trashListFolder(db.db, ownerActor, root.id)).resolves.toEqual({
      outcome: "found",
      value: null,
    });

    expect((await folderRow(root.id)).deleted_at).not.toBeNull();
    expect((await folderRow(child.id)).deleted_at).toBeNull();
  });

  it("hides the lists of the folder and its subfolders and publishes each one", async () => {
    const root = await folderNamed("Recipes");
    const child = await folderNamed("Desserts", root.id);
    const atRoot = await listIn(root.id, "Soup");
    const inChild = await listIn(child.id, "Cake");

    await trashListFolder(db.db, ownerActor, root.id);

    expect((await listRow(atRoot.id)).folder_trashed_at).not.toBeNull();
    expect((await listRow(inChild.id)).folder_trashed_at).not.toBeNull();
    expect(await updatedPayloadsFor(atRoot.id)).toEqual([
      expect.objectContaining({ listId: atRoot.id, deletedAt: expect.any(String) }),
    ]);
    expect(await updatedPayloadsFor(inChild.id)).toEqual([
      expect.objectContaining({ listId: inChild.id, deletedAt: expect.any(String) }),
    ]);
  });

  it("does not change the updated time of a hidden list", async () => {
    const root = await folderNamed("Recipes");
    const list = await listIn(root.id, "Soup");
    const before = await db.admin.query<{ updated_at: Date }>(
      "SELECT updated_at FROM lists.list WHERE list_id = $1",
      [list.id],
    );

    await trashListFolder(db.db, ownerActor, root.id);

    const after = await db.admin.query<{ updated_at: Date }>(
      "SELECT updated_at FROM lists.list WHERE list_id = $1",
      [list.id],
    );
    expect(after.rows[0].updated_at).toEqual(before.rows[0].updated_at);
  });

  it("answers not-found for a folder already in the trash", async () => {
    const root = await folderNamed("Recipes");
    await trashListFolder(db.db, ownerActor, root.id);

    await expect(trashListFolder(db.db, ownerActor, root.id)).resolves.toEqual({
      outcome: "not-found",
    });
  });

  it("restores the folder, its subfolders and their lists, and publishes them as visible", async () => {
    const root = await folderNamed("Recipes");
    const child = await folderNamed("Desserts", root.id);
    const atRoot = await listIn(root.id, "Soup");
    const inChild = await listIn(child.id, "Cake");
    await trashListFolder(db.db, ownerActor, root.id);

    const restored = await restoreListFolder(db.db, ownerActor, root.id);

    expect(restored).toMatchObject({
      outcome: "found",
      value: { id: root.id, deletedAt: null, listCount: 1 },
    });
    expect((await listRow(atRoot.id)).folder_trashed_at).toBeNull();
    expect((await listRow(inChild.id)).folder_trashed_at).toBeNull();
    expect((await updatedPayloadsFor(atRoot.id)).at(-1)?.deletedAt).toBeNull();
    expect((await updatedPayloadsFor(inChild.id)).at(-1)?.deletedAt).toBeNull();
  });

  it("keeps a subfolder trashed on its own hidden after its parent is restored", async () => {
    const root = await folderNamed("Recipes");
    const child = await folderNamed("Desserts", root.id);
    const atRoot = await listIn(root.id, "Soup");
    const inChild = await listIn(child.id, "Cake");
    await trashListFolder(db.db, ownerActor, child.id);
    await trashListFolder(db.db, ownerActor, root.id);

    await restoreListFolder(db.db, ownerActor, root.id);

    expect((await listRow(atRoot.id)).folder_trashed_at).toBeNull();
    expect((await listRow(inChild.id)).folder_trashed_at).not.toBeNull();
    expect((await folderRow(child.id)).deleted_at).not.toBeNull();
  });

  it("answers not-trashed when restoring a live folder", async () => {
    const root = await folderNamed("Recipes");

    await expect(restoreListFolder(db.db, ownerActor, root.id)).resolves.toEqual({
      outcome: "not-trashed",
    });
  });

  it("refuses to restore when a live sibling took the name meanwhile", async () => {
    const root = await folderNamed("Recipes");
    await trashListFolder(db.db, ownerActor, root.id);
    await folderNamed("Recipes");

    await expect(restoreListFolder(db.db, ownerActor, root.id)).resolves.toEqual({
      outcome: "name-taken",
    });
  });

  it("does not let a trashed folder's name block a new sibling", async () => {
    const root = await folderNamed("Recipes");
    await trashListFolder(db.db, ownerActor, root.id);

    await expect(renameListFolder(db.db, ownerActor, root.id, "Recipes")).resolves.toMatchObject({
      outcome: "not-found",
    });
    await expect(folderNamed("Recipes")).resolves.toMatchObject({ name: "Recipes" });
  });

  it("answers not-found to a person outside the family or owner", async () => {
    const root = await folderNamed("Recipes");

    await expect(
      trashListFolder(db.db, { userId: stranger, familyId: null }, root.id),
    ).resolves.toEqual({ outcome: "not-found" });
    await expect(restoreListFolder(db.db, strangerActor, root.id)).resolves.toEqual({
      outcome: "not-found",
    });
  });
});
