// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { familyMemberAddedV1, familyMemberRemovedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createList } from "../../application/create-list.js";
import { getList } from "../../application/get-list.js";
import type { ListsActor } from "../../types.js";
import { registerFamilyMembershipSubscribers } from "./register-family-membership-subscribers.js";

describe("family list creation after membership events were pruned", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const familyOwner = { ownerUserId: null, ownerFamilyId: familyId };
  const as = (userId: string): ListsActor => ({ userId, familyId });

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    for (const [id, name] of [
      [annaId, "Anna"],
      [benId, "Ben"],
      [caraId, "Cara"],
    ] as const) {
      await seedUserDirectory(db.admin, id, name);
    }
  });

  const publishJoin = (userId: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId, sourceVersion },
        { userId, role: "member" },
      ),
    );

  const publishLeave = (userId: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const deliver = async (): Promise<void> => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const createFamilyList = (userId: string) =>
    createList(db.db, as(userId), familyOwner, {
      scope: "family",
      title: "Groceries",
      listType: "shopping",
    });

  it("creates a family list through the family context before any membership event is delivered", async () => {
    const list = await createFamilyList(annaId);

    expect(list).toMatchObject({ ownerFamilyId: familyId });
  });

  it("accepts a family list once the re-sent membership of the member is delivered", async () => {
    await publishJoin(annaId, 2);
    await deliver();

    const list = await createFamilyList(annaId);

    expect(list).toMatchObject({ ownerFamilyId: familyId });
  });

  it("lets another member open a family list after the re-sent membership is delivered", async () => {
    await publishJoin(annaId, 2);
    await publishJoin(benId, 2);
    await deliver();
    const list = await createFamilyList(annaId);

    expect(await getList(db.db, as(benId), list.id)).toMatchObject({ outcome: "found" });
  });

  it("makes a member whose stored row is not a member a member again at the next version", async () => {
    await publishLeave(caraId, 3);
    await deliver();
    await publishJoin(caraId, 4);
    await deliver();

    const list = await createFamilyList(caraId);

    expect(list).toMatchObject({ ownerFamilyId: familyId });
  });
});
