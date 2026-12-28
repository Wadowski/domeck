// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const queryAs = async (client: Client, owner: Context, sql: string, params: unknown[] = []) => {
  await client.query("BEGIN");
  try {
    if (owner.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [owner.familyId]);
    }
    if (owner.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [owner.userId]);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("lists folders migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  const insertFolder = async (
    owner: Context,
    name = "Work",
    parentId: string | null = null,
  ): Promise<string> => {
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO lists.folder (folder_id, parent_id, family_id, user_id, name) VALUES ($1, $2, $3, $4, $5)",
      [folderId, parentId, owner.familyId ?? null, owner.userId ?? null, name],
    );
    return folderId;
  };

  const insertList = async (owner: Context, folderId: string | null = null) => {
    const listId = randomUUID();
    await db.admin.query(
      "INSERT INTO lists.list (list_id, family_id, user_id, folder_id, title, list_type) VALUES ($1, $2, $3, $4, 'Shared list', 'general')",
      [listId, owner.familyId ?? null, owner.userId ?? null, folderId],
    );
    return listId;
  };

  const insertShare = (
    listId: string,
    owner: Context,
    sharedWith: string,
    accessType: "view" | "edit",
  ) =>
    db.admin.query(
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, family_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        listId,
        sharedWith,
        accessType,
        owner.userId ?? null,
        owner.familyId ?? null,
        owner.userId ?? null,
      ],
    );

  const seedMembership = async (familyId: string, userId: string) => {
    await db.admin.query(
      "INSERT INTO lists.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [familyId, userId],
    );
    await db.admin.query(
      "INSERT INTO lists.family_member_role (family_id, user_id, is_admin, source_version) VALUES ($1, $2, false, 1)",
      [familyId, userId],
    );
  };

  it("creates the folder table and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'lists' AND table_name = 'list' AND column_name IN ('folder_id', 'folder_trashed_at')",
    );

    expect(rows.map((row) => row.column_name).sort()).toEqual(["folder_id", "folder_trashed_at"]);
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("hides a personal folder from another user", async () => {
    const owner = { userId: randomUUID() };
    const folderId = await insertFolder(owner);

    const own = await queryAs(app, owner, "SELECT folder_id FROM lists.folder");
    const other = await queryAs(
      app,
      { userId: randomUUID() },
      "SELECT folder_id FROM lists.folder",
    );

    expect(own).toEqual([{ folder_id: folderId }]);
    expect(other).toEqual([]);
  });

  it("shows a family folder to its members and hides it from a non-member", async () => {
    const familyId = randomUUID();
    const member = randomUUID();
    const outsider = randomUUID();
    await seedMembership(familyId, member);
    const folderId = await insertFolder({ familyId });

    const members = await queryAs(app, { userId: member }, "SELECT folder_id FROM lists.folder");
    const outsiders = await queryAs(
      app,
      { userId: outsider },
      "SELECT folder_id FROM lists.folder",
    );

    expect(members).toEqual([{ folder_id: folderId }]);
    expect(outsiders).toEqual([]);
  });

  it("rejects a folder with both an owning family and an owning user, or with neither", async () => {
    await expect(
      db.admin.query(
        "INSERT INTO lists.folder (folder_id, family_id, user_id, name) VALUES ($1, $2, $3, 'Both')",
        [randomUUID(), randomUUID(), randomUUID()],
      ),
    ).rejects.toThrow(/folder_one_owner/);
    await expect(
      db.admin.query("INSERT INTO lists.folder (folder_id, name) VALUES ($1, 'Neither')", [
        randomUUID(),
      ]),
    ).rejects.toThrow(/folder_one_owner/);
  });

  it("rejects a list in a folder of another owner", async () => {
    const folderOwner = { userId: randomUUID() };
    const listOwner = { userId: randomUUID() };
    const folderId = await insertFolder(folderOwner);

    await expect(insertList(listOwner, folderId)).rejects.toThrow(/list_folder_fkey/);
  });

  it("rejects a sibling name taken case-insensitively, and allows the same name under another parent", async () => {
    const owner = { userId: randomUUID() };
    const parentId = await insertFolder(owner, "Home");
    await insertFolder(owner, "Errands", parentId);

    await expect(insertFolder(owner, "errands", parentId)).rejects.toThrow(
      /folder_name_per_parent_idx/,
    );
    await expect(insertFolder(owner, "Errands")).resolves.toEqual(expect.any(String));
  });

  it("refuses a shared editor who moves the list to another folder", async () => {
    const owner = { userId: randomUUID() };
    const sharee = randomUUID();
    const folderId = await insertFolder(owner);
    const listId = await insertList(owner);
    await insertShare(listId, owner, sharee, "edit");

    await expect(
      queryAs(
        app,
        { userId: sharee },
        "UPDATE lists.list SET folder_id = $2, version = version + 1 WHERE list_id = $1",
        [listId, folderId],
      ),
    ).rejects.toThrow(/a shared editor may change only the title/);
  });

  it("hides a list in a trashed folder from its sharee and from its items, and refuses a share on it", async () => {
    const owner = { userId: randomUUID() };
    const sharee = randomUUID();
    const folderId = await insertFolder(owner);
    const listId = await insertList(owner, folderId);
    await insertShare(listId, owner, sharee, "edit");
    await db.admin.query(
      "INSERT INTO lists.item (item_id, list_id, list_type, user_id, text, normalized_text, status, version, created_by_user_id, updated_by_user_id) VALUES ($1, $2, 'general', $3, 'Milk', 'milk', 'open', 1, $3, $3)",
      [randomUUID(), listId, owner.userId],
    );
    await db.admin.query("UPDATE lists.list SET folder_trashed_at = now() WHERE list_id = $1", [
      listId,
    ]);

    const lists = await queryAs(app, { userId: sharee }, "SELECT list_id FROM lists.list");
    const items = await queryAs(app, { userId: sharee }, "SELECT item_id FROM lists.item");
    const renamed = await queryAs(
      app,
      { userId: sharee },
      "UPDATE lists.list SET title = 'Renamed', version = version + 1 WHERE list_id = $1 RETURNING list_id",
      [listId],
    );
    const ownerLists = await queryAs(
      app,
      owner,
      "SELECT list_id FROM lists.list WHERE list_id = $1",
      [listId],
    );
    const newSharee = randomUUID();
    const shareInsert = queryAs(
      app,
      owner,
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
       VALUES ($1, $2, 'view', $3, $3)`,
      [listId, newSharee, owner.userId],
    );

    expect(lists).toEqual([]);
    expect(items).toEqual([]);
    expect(renamed).toEqual([]);
    expect(ownerLists).toEqual([{ list_id: listId }]);
    await expect(shareInsert).rejects.toThrow(/row-level security/);
  });
});
