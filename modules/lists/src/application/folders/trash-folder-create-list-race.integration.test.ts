// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type { ListFolderRecord, ListOwner, ListsActor, ListRecord } from "../../types.js";
import { createList } from "../create-list.js";
import { FolderNotFoundError } from "../errors/folder-not-found-error.js";
import { createListFolder } from "./create-list-folder.js";
import { trashListFolder } from "./trash-list-folder.js";

const RACE_ROUNDS = 10;

describe("creating a list while its folder is trashed", { timeout: 120_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const familyId = randomUUID();
  const ownerActor: ListsActor = { userId: owner, familyId: null };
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

  const folderNamed = async (name: string): Promise<ListFolderRecord> => {
    const outcome = await createListFolder(db.db, ownerActor, personal, {
      scope: "personal",
      parentId: null,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value;
  };

  const listedTrashFlag = async (listId: string): Promise<Date | null> => {
    const { rows } = await db.admin.query<{ folder_trashed_at: Date | null }>(
      "SELECT folder_trashed_at FROM lists.list WHERE list_id = $1",
      [listId],
    );
    return rows[0]?.folder_trashed_at ?? null;
  };

  const createdInside = (folderId: string, title: string) =>
    createList(db.db, ownerActor, personal, {
      scope: "personal",
      title,
      listType: "general",
      folderId,
    });

  it("never leaves a list visible inside a folder that was trashed at the same time", async () => {
    for (let round = 0; round < RACE_ROUNDS; round += 1) {
      const folder = await folderNamed(`Race ${round}`);
      const [trashed, created] = await Promise.allSettled([
        trashListFolder(db.db, ownerActor, folder.id),
        createdInside(folder.id, `List ${round}`),
      ]);

      expect(trashed.status).toBe("fulfilled");
      if (created.status === "rejected") {
        expect(created.reason).toBeInstanceOf(FolderNotFoundError);
        continue;
      }
      const list: ListRecord = created.value;
      expect(await listedTrashFlag(list.id)).not.toBeNull();
    }
  });
});
