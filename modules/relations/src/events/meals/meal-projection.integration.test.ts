// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import { mealProjectionHandler } from "./meal-projection-handler.js";

describe("meal projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const userId = randomUUID();
  const mealId = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const apply = (type: string, sourceVersion: number, title: string) =>
    mealProjectionHandler(db.db, {
      id: randomUUID(),
      type,
      version: 1,
      occurredAt: "2026-12-01T09:00:00.000Z",
      traceId: "trace-under-test",
      familyId: null,
      userId,
      sourceVersion,
      payload: { mealId, title },
    } as unknown as Parameters<typeof mealProjectionHandler>[1]);

  const storedTitle = async () => {
    const { rows } = await db.admin.query<{ title: string }>(
      "SELECT title FROM relations.linkable_entity WHERE entity_type = 'meal' AND entity_id = $1",
      [mealId],
    );
    return rows[0]?.title;
  };

  it("stores a created meal with its title", async () => {
    await apply("meal-created-v1", 1, "Soup");

    expect(await storedTitle()).toBe("Soup");
  });

  it("takes the title of a later version after versions it does not consume", async () => {
    await apply("meal-created-v1", 1, "Soup");

    await apply("meal-version-published-v1", 3, "Tomato soup");

    expect(await storedTitle()).toBe("Tomato soup");
  });

  it("ignores an older version that arrives again", async () => {
    await apply("meal-version-published-v1", 3, "Tomato soup");

    await apply("meal-created-v1", 1, "Soup");

    expect(await storedTitle()).toBe("Tomato soup");
  });
});
