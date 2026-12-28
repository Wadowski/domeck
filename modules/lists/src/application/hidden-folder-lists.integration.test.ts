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
import { countLists } from "./count-lists.js";
import { createList } from "./create-list.js";
import { createListFolder } from "./folders/create-list-folder.js";
import { trashListFolder } from "./folders/trash-list-folder.js";
import { restoreListFolder } from "./folders/restore-list-folder.js";
import { getList } from "./get-list.js";
import { listLists } from "./list-lists.js";
import { searchLists } from "./search-lists.js";
import { trashList } from "./trash-list.js";
import { restoreList } from "./restore-list.js";
import { updateList } from "./update-list.js";
import { listListItems } from "./items/list-list-items.js";
import { shareList } from "./shares/share-list.js";
import { listSharedWithMe } from "./shares/list-shared-with-me.js";

describe("lists in a hidden folder", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const familyId = randomUUID();
  const member = randomUUID();
  const ownerActor: ListsActor = { userId: owner, familyId: null };
  const shareeActor: ListsActor = { userId: sharee, familyId: null };
  const memberActor: ListsActor = { userId: member, familyId };
  const personal: ListOwner = { ownerUserId: owner, ownerFamilyId: null };
  const family: ListOwner = { ownerUserId: null, ownerFamilyId: familyId };
  const familyOwnerActor: ListsActor = { userId: owner, familyId };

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
       ($1, 'Owner', 1), ($2, 'Sharee', 1), ($3, 'Member', 1)`,
      [owner, sharee, member],
    );
    await seedFamilyMember(db.admin, familyId, owner, true);
    await seedFamilyMember(db.admin, familyId, member, true);
  });

  const query = (overrides: Partial<ListListQuery> = {}): ListListQuery => ({
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
    trashed: false,
    ...overrides,
  });

  const folderIn = async (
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

  const listIn = async (
    folderId: string,
    title: string,
    owner_: ListOwner,
    who: ListsActor,
  ): Promise<ListRecord> =>
    createList(db.db, who, owner_, {
      scope: owner_.ownerFamilyId === null ? "personal" : "family",
      title,
      listType: "general",
      folderId,
    });

  const idsOf = async (who: ListsActor): Promise<string[]> =>
    (await listLists(db.db, who, query(), null)).items.map((item) => item.id);

  it("hides a personal list from its owner, its sharee and the owner's searches and counts", async () => {
    const folder = await folderIn("Recipes", personal, ownerActor);
    const list = await listIn(folder.id, "Soup night", personal, ownerActor);
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "edit" });
    const countBefore = await countLists(db.db, ownerActor);

    await trashListFolder(db.db, ownerActor, folder.id);

    expect(await getList(db.db, ownerActor, list.id)).toEqual({ outcome: "not-found" });
    expect(await getList(db.db, shareeActor, list.id)).toEqual({ outcome: "not-found" });
    expect(await idsOf(ownerActor)).not.toContain(list.id);
    expect(await idsOf(shareeActor)).not.toContain(list.id);
    expect((await countLists(db.db, ownerActor)).all).toBe(countBefore.all - 1);
    expect((await searchLists(db.db, ownerActor, { q: "Soup", limit: 20 })).items).toEqual([]);
    expect((await searchLists(db.db, shareeActor, { q: "Soup", limit: 20 })).items).toEqual([]);
    expect(await listSharedWithMe(db.db, shareeActor)).toEqual([]);
  });

  it("refuses updates and item reads of a hidden list", async () => {
    const folder = await folderIn("Recipes", personal, ownerActor);
    const list = await listIn(folder.id, "Soup night", personal, ownerActor);
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "edit" });
    await trashListFolder(db.db, ownerActor, folder.id);

    await expect(
      updateList(db.db, ownerActor, list.id, { expectedVersion: list.version, title: "New" }),
    ).resolves.toEqual({ outcome: "not-found" });
    await expect(
      updateList(db.db, shareeActor, list.id, { expectedVersion: list.version, title: "New" }),
    ).resolves.toEqual({ outcome: "not-found" });
    await expect(listListItems(db.db, shareeActor, list.id)).resolves.toEqual({
      outcome: "not-found",
    });
  });

  it("hides a family list from a family member the same way", async () => {
    const folder = await folderIn("Family trips", family, familyOwnerActor);
    const list = await listIn(folder.id, "Lake trip", family, familyOwnerActor);
    expect(await getList(db.db, memberActor, list.id)).toMatchObject({ outcome: "found" });

    await trashListFolder(db.db, familyOwnerActor, folder.id);

    expect(await getList(db.db, memberActor, list.id)).toEqual({ outcome: "not-found" });
    expect(await idsOf(memberActor)).not.toContain(list.id);
    expect((await searchLists(db.db, memberActor, { q: "Lake", limit: 20 })).items).toEqual([]);
  });

  it("shows the hidden list only in Trash, and restoring it puts it in no folder", async () => {
    const folder = await folderIn("Recipes", personal, ownerActor);
    const list = await listIn(folder.id, "Soup night", personal, ownerActor);
    await trashList(db.db, ownerActor, list.id);
    await trashListFolder(db.db, ownerActor, folder.id);

    const trashed = await listLists(db.db, ownerActor, query({ trashed: true }), null);
    expect(trashed.items.map((item) => item.id)).toContain(list.id);

    const restored = await restoreList(db.db, ownerActor, list.id);

    expect(restored).toMatchObject({
      outcome: "found",
      value: { folderId: null, deletedAt: null },
    });
    expect(await idsOf(ownerActor)).toContain(list.id);
    await restoreListFolder(db.db, ownerActor, folder.id);
    expect(await idsOf(ownerActor)).toContain(list.id);
  });
});
