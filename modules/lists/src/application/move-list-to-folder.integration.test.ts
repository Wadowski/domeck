// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../test/types.js";
import type {
  ListFolderRecord,
  ListListQuery,
  ListRecord,
  ListsActor,
  ListOwner,
} from "../types.js";
import { createList } from "./create-list.js";
import { FolderNotFoundError } from "./errors/folder-not-found-error.js";
import { createListFolder } from "./folders/create-list-folder.js";
import { getList } from "./get-list.js";
import { listLists } from "./list-lists.js";
import { moveListToFolder } from "./move-list-to-folder.js";
import { shareList } from "./shares/share-list.js";

describe("moveListToFolder and lists in folders", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const familyId = randomUUID();
  const ownerActor: ListsActor = { userId: owner, familyId: null };
  const shareeActor: ListsActor = { userId: sharee, familyId: null };
  const personal: ListOwner = { ownerUserId: owner, ownerFamilyId: null };
  const family: ListOwner = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES
       ($1, 'Owner', 1), ($2, 'Sharee', 1)`,
      [owner, sharee],
    );
    await seedFamilyMember(db.admin, familyId, owner, true);
  });

  const folderNamed = async (
    name: string,
    owner_: ListOwner,
    who: ListsActor,
  ): Promise<ListFolderRecord> => {
    const outcome = await createListFolder(db.db, who, owner_, {
      scope: owner_.ownerFamilyId === null ? "personal" : "family",
      parentId: null,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value;
  };

  const personalList = (folderId: string | null = null): Promise<ListRecord> =>
    createList(db.db, ownerActor, personal, {
      scope: "personal",
      title: "Groceries",
      listType: "shopping",
      folderId,
    });

  const query = (overrides: Partial<ListListQuery> = {}): ListListQuery => ({
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
    trashed: false,
    ...overrides,
  });

  it("creates a list in a folder of the same owner", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);

    const list = await personalList(folder.id);

    expect(list.folderId).toBe(folder.id);
  });

  it("refuses to create a list in a folder of another owner", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);

    await expect(
      createList(
        db.db,
        shareeActor,
        { ownerUserId: sharee, ownerFamilyId: null },
        {
          scope: "personal",
          title: "Books",
          listType: "general",
          folderId: folder.id,
        },
      ),
    ).rejects.toBeInstanceOf(FolderNotFoundError);
  });

  it("moves a list into a folder, between folders and out of a folder", async () => {
    const first = await folderNamed("Recipes", personal, ownerActor);
    const second = await folderNamed("Travel", personal, ownerActor);
    const list = await personalList();

    const into = await moveListToFolder(db.db, ownerActor, list.id, first.id);
    const between = await moveListToFolder(db.db, ownerActor, list.id, second.id);
    const out = await moveListToFolder(db.db, ownerActor, list.id, null);

    expect(into).toMatchObject({ outcome: "found", value: { folderId: first.id } });
    expect(between).toMatchObject({ outcome: "found", value: { folderId: second.id } });
    expect(out).toMatchObject({ outcome: "found", value: { folderId: null } });
  });

  it("keeps a moved list in All lists", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);
    const list = await personalList();

    await moveListToFolder(db.db, ownerActor, list.id, folder.id);
    const page = await listLists(db.db, ownerActor, query(), null);

    expect(page.items.map((item) => item.id)).toContain(list.id);
  });

  it("refuses to move a personal list into a family folder", async () => {
    const familyFolder = await folderNamed("Family trips", family, {
      userId: owner,
      familyId,
    });
    const list = await personalList();

    await expect(moveListToFolder(db.db, ownerActor, list.id, familyFolder.id)).resolves.toEqual({
      outcome: "not-found",
    });
  });

  it("refuses to move a list into an unknown folder", async () => {
    const list = await personalList();

    await expect(moveListToFolder(db.db, ownerActor, list.id, randomUUID())).resolves.toEqual({
      outcome: "not-found",
    });
  });

  it("lets a sharee see no folder and refuses to move the list", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);
    const list = await personalList(folder.id);
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "edit" });

    const read = await getList(db.db, shareeActor, list.id);
    const moved = await moveListToFolder(db.db, shareeActor, list.id, null);

    expect(read).toMatchObject({ outcome: "found", value: { folderId: null } });
    expect(moved).toEqual({ outcome: "forbidden" });
  });

  it("returns the folder to the owner when reading the list", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);
    const list = await personalList(folder.id);

    await expect(getList(db.db, ownerActor, list.id)).resolves.toMatchObject({
      outcome: "found",
      value: { folderId: folder.id },
    });
  });

  it("filters the lists by folder", async () => {
    const folder = await folderNamed("Recipes", personal, ownerActor);
    const inside = await personalList(folder.id);
    await personalList();

    const page = await listLists(db.db, ownerActor, query({ folderId: folder.id }), null);

    expect(page.items.map((item) => item.id)).toEqual([inside.id]);
  });
});
