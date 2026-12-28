// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type {
  CreateListFolderInput,
  ListFolderRecord,
  ListOwner,
  ListsActor,
} from "../../types.js";
import { createListFolder } from "./create-list-folder.js";
import { renameListFolder } from "./rename-list-folder.js";

describe("list folder use cases", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const memberId = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const personal: ListOwner = { ownerUserId: userId, ownerFamilyId: null };
  const family: ListOwner = { ownerUserId: null, ownerFamilyId: familyId };
  const actor: ListsActor = { userId, familyId: null };
  const familyActor: ListsActor = { userId, familyId };
  const memberActor: ListsActor = { userId: memberId, familyId };
  const strangerActor: ListsActor = { userId: stranger, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, familyId, memberId, true);
  });

  const create = (
    input: Partial<CreateListFolderInput> & { name: string },
    owner: ListOwner = personal,
    who: ListsActor = actor,
  ) => createListFolder(db.db, who, owner, { scope: "personal", parentId: null, ...input });

  const createdFolder = async (
    input: Partial<CreateListFolderInput> & { name: string },
    owner: ListOwner = personal,
    who: ListsActor = actor,
  ): Promise<ListFolderRecord> => {
    const outcome = await create(input, owner, who);
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value;
  };

  const createChain = async (depth: number): Promise<ListFolderRecord> => {
    let parentId: string | null = null;
    let last: ListFolderRecord | null = null;
    for (let level = 1; level <= depth; level += 1) {
      last = await createdFolder({ name: `Level ${level}`, parentId });
      parentId = last.id;
    }
    if (last === null) {
      throw new Error("no folder created");
    }
    return last;
  };

  it("creates a root personal folder with no lists", async () => {
    const outcome = await create({ name: "Recipes" });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { name: "Recipes", parentId: null, listCount: 0, ownerUserId: userId },
    });
  });

  it("creates a root family folder for a member", async () => {
    const outcome = await create({ name: "Home", scope: "family" }, family, familyActor);

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { name: "Home", ownerFamilyId: familyId, ownerUserId: null },
    });
  });

  it("creates a folder under a live parent of the same owner", async () => {
    const parent = await createdFolder({ name: "Recipes" });

    const child = await create({ name: "Soups", parentId: parent.id });

    expect(child).toMatchObject({ outcome: "found", value: { parentId: parent.id } });
  });

  it("answers not-found for a parent that belongs to another owner", async () => {
    const foreign = await createdFolder({ name: "Private" }, family, familyActor);

    const outcome = await create({ name: "Soups", parentId: foreign.id });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found for a parent in the trash", async () => {
    const parent = await createdFolder({ name: "Recipes" });
    await db.admin.query("UPDATE lists.folder SET deleted_at = now() WHERE folder_id = $1", [
      parent.id,
    ]);

    const outcome = await create({ name: "Soups", parentId: parent.id });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("allows five levels of nesting and refuses a sixth", async () => {
    const fifth = await createChain(5);

    const outcome = await create({ name: "Too deep", parentId: fifth.id });

    expect(outcome).toEqual({ outcome: "too-deep" });
  });

  it("refuses a sibling name that differs only in case", async () => {
    await createdFolder({ name: "Recipes" });

    const outcome = await create({ name: "recipes" });

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("allows a sibling name that is only taken by a trashed folder", async () => {
    await createdFolder({ name: "Recipes" });
    await db.admin.query("UPDATE lists.folder SET deleted_at = now()");

    const outcome = await create({ name: "Recipes" });

    expect(outcome).toMatchObject({ outcome: "found", value: { name: "Recipes" } });
  });

  it("answers not-found when a stranger creates a folder under a family folder", async () => {
    const familyFolder = await createdFolder(
      { name: "Home", scope: "family" },
      family,
      familyActor,
    );

    const outcome = await create(
      { name: "Soups", parentId: familyFolder.id },
      family,
      strangerActor,
    );

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found when a stranger renames a family folder", async () => {
    const familyFolder = await createdFolder(
      { name: "Home", scope: "family" },
      family,
      familyActor,
    );

    const outcome = await renameListFolder(db.db, strangerActor, familyFolder.id, "Renamed");

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("lets another member of the family rename a family folder", async () => {
    const familyFolder = await createdFolder(
      { name: "Home", scope: "family" },
      family,
      familyActor,
    );

    const outcome = await renameListFolder(db.db, memberActor, familyFolder.id, "Household");

    expect(outcome).toMatchObject({ outcome: "found", value: { name: "Household" } });
  });

  it("answers name-taken when a rename reuses a live sibling name", async () => {
    await createdFolder({ name: "Recipes" });
    const soups = await createdFolder({ name: "Soups" });

    const outcome = await renameListFolder(db.db, actor, soups.id, "RECIPES");

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("answers not-found when renaming a folder in the trash", async () => {
    const recipes = await createdFolder({ name: "Recipes" });
    await db.admin.query("UPDATE lists.folder SET deleted_at = now() WHERE folder_id = $1", [
      recipes.id,
    ]);

    const outcome = await renameListFolder(db.db, actor, recipes.id, "Cooking");

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
