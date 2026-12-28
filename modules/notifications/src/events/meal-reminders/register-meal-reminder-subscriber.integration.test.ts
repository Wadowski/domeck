// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { calendarMealReminderDueV1, calendarMealReminderWithdrawnV1 } from "@offgrid/contracts";
import type { AnyEventDefinition } from "@offgrid/contracts";
import { rawSqlExecutor, withUserContext } from "@offgrid/db";
import { createEventBus, publish, replayEvents } from "@offgrid/event-bus";
import { createMemoryErrorSink, currentTraceId, resolveTraceId } from "@offgrid/observability";
import type { Logger } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startNotificationsTestDatabase } from "../../../test/start-notifications-test-database.js";
import type { NotificationsTestDatabase } from "../../../test/types.js";
import { listOwnNotifications } from "../../application/inbox/list-own-notifications.js";
import type { NotificationHub } from "../../types.js";
import { registerMealReminderSubscriber } from "./register-meal-reminder-subscriber.js";

const fakeLogger = (): Logger =>
  ({
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    child: vi.fn(),
  }) as unknown as Logger;

describe("registerMealReminderSubscriber", { timeout: 60_000 }, () => {
  let db: NotificationsTestDatabase;

  beforeAll(async () => {
    db = await startNotificationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const subscribed = () => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    const deliver = vi.fn(async () => undefined);
    const publishSignal = vi.fn();
    const subscribe = vi.spyOn(bus, "subscribeToEvents");
    registerMealReminderSubscriber(
      { eventBus: bus, logger: fakeLogger(), db: db.db, currentUserId: () => null } as never,
      [{ name: "recording", deliver }],
      { publishSignal } as unknown as NotificationHub,
    );
    const [subscription] = subscribe.mock.calls[0] ?? [];
    return { bus, deliver, publishSignal, subscription };
  };

  const publishAs = (userId: string, definition: AnyEventDefinition, payload: object) =>
    db.db.$transaction(async (tx) => {
      await withUserContext(tx, userId);
      await publish(
        rawSqlExecutor(tx),
        definition,
        {
          id: randomUUID(),
          type: definition.name,
          version: definition.version,
          occurredAt: new Date().toISOString(),
          traceId: resolveTraceId(currentTraceId()),
          familyId: null,
          sourceVersion: 1,
          payload,
        },
        { userId },
      );
    });

  const due = (userId: string, eventId: string, kind: "meal" | "prep" = "meal") => {
    const itemId = randomUUID();
    const payload = { eventId, userId, itemId, date: "2026-11-20", kind, title: "Dinner: Stew" };
    return publishAs(userId, calendarMealReminderDueV1, payload).then(() => payload);
  };

  const withdraw = (userId: string, eventId: string) =>
    publishAs(userId, calendarMealReminderWithdrawnV1, { eventId, userId });

  const inboxOf = async (userId: string) => {
    const { rows } = await db.admin.query<{ type: string; data: Record<string, string> }>(
      "SELECT type, data FROM notifications.notification WHERE user_id = $1 ORDER BY type",
      [userId],
    );
    return rows;
  };

  it.each([
    ["meal", "meal-reminder"],
    ["prep", "meal-prep-reminder"],
  ] as const)("writes a %s fact as a %s notice under Meals", async (kind, type) => {
    const anna = randomUUID();
    const { bus } = subscribed();

    const { eventId, itemId, date, title } = await due(anna, randomUUID(), kind);
    await bus.deliverPending();

    expect(await inboxOf(anna)).toEqual([{ type, data: { eventId, itemId, date, title } }]);
    const meals = await listOwnNotifications(db.db, anna, { limit: 20, category: "meals" });
    const calendar = await listOwnNotifications(db.db, anna, { limit: 20, category: "calendar" });
    expect(meals.notifications).toEqual([expect.objectContaining({ type, category: "meals" })]);
    expect(calendar.notifications).toEqual([]);
  });

  it("adds nothing and calls no channel again when a fact is redelivered", async () => {
    const anna = randomUUID();
    const { bus, deliver, subscription } = subscribed();
    await due(anna, randomUUID());
    await bus.deliverPending();

    await replayEvents(subscription as never, { pool: db.pool });

    expect(await inboxOf(anna)).toHaveLength(1);
    expect(deliver).toHaveBeenCalledTimes(1);
  });

  it("deletes only the meal notices of that event and that person, and signals once", async () => {
    const anna = randomUUID();
    const tom = randomUUID();
    const eventId = randomUUID();
    const { bus, publishSignal } = subscribed();
    await due(anna, eventId);
    await due(anna, randomUUID(), "prep");
    await due(tom, eventId);
    await db.admin.query(
      "INSERT INTO notifications.notification (notification_id, user_id, type, data) VALUES ($1, $2, 'event-reminder', $3)",
      [randomUUID(), anna, JSON.stringify({ eventId })],
    );

    await withdraw(anna, eventId);
    await bus.deliverPending();

    expect((await inboxOf(anna)).map((row) => row.type)).toEqual([
      "event-reminder",
      "meal-prep-reminder",
    ]);
    expect(await inboxOf(tom)).toHaveLength(1);
    expect(publishSignal).toHaveBeenCalledTimes(1);
    expect(publishSignal).toHaveBeenCalledWith(anna, { kind: "notifications-changed" });
  });

  it("leaves no notice when a withdrawal follows a due fact", async () => {
    const anna = randomUUID();
    const eventId = randomUUID();
    const { bus } = subscribed();
    await due(anna, eventId);
    await withdraw(anna, eventId);

    await bus.deliverPending();

    expect(await inboxOf(anna)).toEqual([]);
  });

  it("signals nothing when there is no notice to delete", async () => {
    const { bus, publishSignal } = subscribed();
    await withdraw(randomUUID(), randomUUID());

    await bus.deliverPending();

    expect(publishSignal).not.toHaveBeenCalled();
  });
});
