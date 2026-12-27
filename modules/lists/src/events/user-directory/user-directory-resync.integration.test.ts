// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { userProfileUpdatedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { listListShareTargets } from "../../application/shares/list-share-targets.js";
import type { ListsActor } from "../../types.js";
import { registerUserDirectorySubscribers } from "./register-user-directory-subscribers.js";

describe("user directory resync after name events were pruned", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const doraId = randomUUID();
  const caraId = randomUUID();
  const caller: ListsActor = { userId: caraId, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
  });

  const publishResentName = (userId: string, displayName: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userProfileUpdatedV1,
        { userId, sourceVersion },
        { userId, displayName },
      ),
    );

  const createBus = (errorSink = createMemoryErrorSink()) => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerUserDirectorySubscribers({ eventBus: bus, db: db.db });
    return bus;
  };

  const stored = async (userId: string) => {
    const { rows } = await db.admin.query(
      "SELECT display_name, source_version FROM lists.user_directory WHERE user_id = $1",
      [userId],
    );
    return rows[0];
  };

  const offeredNames = async (): Promise<string[]> => {
    const page = await listListShareTargets(db.db, caller, { limit: 50 });
    return page.outcome === "found" ? page.value.users.map((user) => user.displayName) : [];
  };

  it("stores the re-sent current names of accounts that were created before the directory existed", async () => {
    const bus = createBus();
    await publishResentName(annaId, "Anna Smith", 1);
    await publishResentName(benId, "Ben Jones", 3);

    await bus.deliverPending();

    expect(await stored(annaId)).toEqual({ display_name: "Anna Smith", source_version: 1 });
    expect(await stored(benId)).toEqual({ display_name: "Ben Jones", source_version: 3 });
  });

  it("offers the re-sent accounts in the share picker of another member", async () => {
    const bus = createBus();
    await publishResentName(annaId, "Anna Smith", 1);
    await publishResentName(benId, "Ben Jones", 3);

    await bus.deliverPending();

    expect(await offeredNames()).toEqual(expect.arrayContaining(["Anna Smith", "Ben Jones"]));
  });

  it("leaves an entry that already holds the same name and version untouched", async () => {
    const bus = createBus();
    await seedUserDirectory(db.admin, doraId, "Dora");
    await publishResentName(doraId, "Dora", 1);

    await bus.deliverPending();

    expect(await stored(doraId)).toEqual({ display_name: "Dora", source_version: 1 });
  });

  it("does not halt the subscriber on a re-sent name beyond version 1", async () => {
    const errorSink = createMemoryErrorSink();
    const bus = createBus(errorSink);
    await publishResentName(benId, "Ben Jones", 3);
    await publishResentName(annaId, "Anna Smith", 1);

    await bus.deliverPending();

    expect(errorSink.list()).toEqual([]);
    expect(await stored(annaId)).toEqual({ display_name: "Anna Smith", source_version: 1 });
  });
});
