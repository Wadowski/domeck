// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { runAsActorContext } from "@offgrid/db";
import type { ModuleTransaction } from "@offgrid/db";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { HeldTransaction, ListsTestDatabase } from "../../../test/types.js";
import { waitUntilBlocked } from "../../../test/wait-until-blocked.js";
import type { ListFolderRecord, ListOwner, ListsActor, ListRecord } from "../../types.js";
import { createList } from "../create-list.js";
import { FolderNotFoundError } from "../errors/folder-not-found-error.js";
import { moveListToFolder } from "../move-list-to-folder.js";
import { restoreList } from "../restore-list.js";
import { createListFolder } from "./create-list-folder.js";
import { restoreListFolder } from "./restore-list-folder.js";
import { trashListFolder } from "./trash-list-folder.js";

describe("folder row locks", { timeout: 60_000 }, () => {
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

  const listIn = async (folderId: string | null, title: string): Promise<ListRecord> =>
    createList(db.db, ownerActor, personal, {
      scope: "personal",
      title,
      listType: "general",
      folderId,
    });

  const holdTransaction = (write: (tx: ModuleTransaction) => Promise<void>): HeldTransaction => {
    let markHeld!: () => void;
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      markHeld = resolve;
    });
    const releaseSignal = new Promise<void>((resolve) => {
      release = resolve;
    });
    const finished = runAsActorContext(db.db, ownerActor, async (tx) => {
      await write(tx);
      markHeld();
      await releaseSignal;
    });
    return { held, release, finished };
  };

  const trackSettlement = <Value>(operation: Promise<Value>) => {
    const state = { settled: false };
    const tracked = operation.finally(() => {
      state.settled = true;
    });
    return { tracked, state };
  };

  it("makes a list create wait for a folder trash and then refuse the folder", async () => {
    const folder = await folderNamed("Trashed while creating");
    const lock = holdTransaction((tx) =>
      tx.listsFolder
        .updateMany({ where: { folderId: folder.id }, data: { deletedAt: new Date() } })
        .then(() => undefined),
    );
    await lock.held;

    const pending = trackSettlement(listIn(folder.id, "Waiting create"));
    await waitUntilBlocked(db.admin);
    expect(pending.state.settled).toBe(false);

    lock.release();
    await lock.finished;
    await expect(pending.tracked).rejects.toBeInstanceOf(FolderNotFoundError);
  });

  it("makes a list move wait for the source folder trash and then leave the list where it was", async () => {
    const source = await folderNamed("Source");
    const target = await folderNamed("Target");
    const list = await listIn(source.id, "Moving list");
    const lock = holdTransaction(async (tx) => {
      await tx.listsFolder.updateMany({
        where: { folderId: source.id },
        data: { deletedAt: new Date() },
      });
      await tx.listsList.updateMany({
        where: { listId: list.id },
        data: { folderTrashedAt: new Date() },
      });
    });
    await lock.held;

    const pending = trackSettlement(moveListToFolder(db.db, ownerActor, list.id, target.id));
    await waitUntilBlocked(db.admin);
    expect(pending.state.settled).toBe(false);

    lock.release();
    await lock.finished;
    expect(await pending.tracked).toEqual({ outcome: "not-found" });
    const { rows } = await db.admin.query<{ folder_id: string | null }>(
      "SELECT folder_id FROM lists.list WHERE list_id = $1",
      [list.id],
    );
    expect(rows[0]?.folder_id).toBe(source.id);
  });

  it("makes a trashed list restore wait for its folder and then end with no folder", async () => {
    const folder = await folderNamed("Trashed with its list");
    const list = await listIn(folder.id, "Trashed list");
    const lock = holdTransaction(async (tx) => {
      await tx.listsFolder.updateMany({
        where: { folderId: folder.id },
        data: { deletedAt: new Date() },
      });
      await tx.listsList.updateMany({
        where: { listId: list.id },
        data: { deletedAt: new Date(), folderTrashedAt: new Date() },
      });
    });
    await lock.held;

    const pending = trackSettlement(restoreList(db.db, ownerActor, list.id));
    await waitUntilBlocked(db.admin);
    expect(pending.state.settled).toBe(false);

    lock.release();
    await lock.finished;
    const outcome = await pending.tracked;
    expect(outcome.outcome).toBe("found");
    const { rows } = await db.admin.query<{
      folder_id: string | null;
      folder_trashed_at: Date | null;
    }>("SELECT folder_id, folder_trashed_at FROM lists.list WHERE list_id = $1", [list.id]);
    expect(rows[0]).toEqual({ folder_id: null, folder_trashed_at: null });
  });

  it("makes a nested folder restore wait for its parent chain", async () => {
    const parent = await folderNamed("Parent");
    const child = await folderNamed("Child", parent.id);
    const trashedChild = await trashListFolder(db.db, ownerActor, child.id);
    expect(trashedChild.outcome).toBe("found");

    const lock = holdTransaction((tx) =>
      tx.listsFolder
        .updateMany({ where: { folderId: parent.id }, data: { updatedAt: new Date() } })
        .then(() => undefined),
    );
    await lock.held;

    const pending = trackSettlement(restoreListFolder(db.db, ownerActor, child.id));
    await waitUntilBlocked(db.admin);
    expect(pending.state.settled).toBe(false);

    lock.release();
    await lock.finished;
    expect((await pending.tracked).outcome).toBe("found");
  });
});
