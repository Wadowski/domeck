// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { createEventBus } from "@domeck/event-bus";
import { createMemoryErrorSink } from "@domeck/observability";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { addMealPlanItem } from "../../application/meal-plans/add-meal-plan-item.js";
import { createFoodMeal } from "../../application/meals/create-food-meal.js";
import { publishFoodMealVersion } from "../../application/meals/publish-food-meal-version.js";
import type { MealStep, MealPlanActor, MealRecord } from "../../types.js";
import { registerPlannedMealRefreshSubscriber } from "./register-planned-meal-refresh-subscriber.js";

const UPDATED_EVENT = "meal-plan-item-updated-v3";
// Refresh skips plan items dated before yesterday, so the clock stays ahead of the fixture dates.
const TEST_NOW = new Date("2026-12-20T12:00:00Z");

const prepStep = (label: string, leadTimeMinutes: number): MealStep => ({
  instruction: `Do ${label}`,
  durationMinutes: null,
  prepLeadTimeMinutes: leadTimeMinutes,
  prepLabel: label,
});

describe("planned meals follow a published included meal", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  let sauce: MealRecord;
  let dish: MealRecord;
  let toast: MealRecord;
  let personalItemId: string;
  let familyItemId: string;
  let otherFamilyItemId: string;
  let pastItemId: string;
  let cookedItemId: string;
  let unrelatedItemId: string;

  const owner = randomUUID();
  const otherOwner = randomUUID();
  const viewOnlyLowestId = "00000000-0000-4000-8000-000000000001";
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const personal: MealPlanActor = { userId: owner, familyId: null };
  const family: MealPlanActor = { userId: owner, familyId };
  const otherFamily: MealPlanActor = { userId: otherOwner, familyId: otherFamilyId };

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const deliver = async () => {
    const errorSink = createMemoryErrorSink();
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerPlannedMealRefreshSubscriber({ eventBus: bus, db: db.db });
    await bus.deliverPending();
    return errorSink;
  };

  const versionOf = async (itemId: string): Promise<number> =>
    (
      await db.admin.query<{ version: number }>(
        "SELECT version FROM food.meal_plan_item WHERE id = $1",
        [itemId],
      )
    ).rows[0]?.version ?? 0;

  const updatedEventsOf = async (itemId: string) =>
    (
      await db.admin.query<{
        user_id: string | null;
        family_id: string | null;
        payload: { itemId: string; prepSteps: { label: string }[] };
      }>(
        `SELECT user_id, family_id, payload FROM outbox.event
          WHERE type = $1 AND payload->>'itemId' = $2 ORDER BY sequence`,
        [UPDATED_EVENT, itemId],
      )
    ).rows;

  const labelsOfLatestUpdate = async (itemId: string): Promise<string[]> => {
    const events = await updatedEventsOf(itemId);
    return events[events.length - 1]?.payload.prepSteps.map((step) => step.label) ?? [];
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: TEST_NOW });
    await db.reset();
    ingredientId = await createTestIngredient(db, "Oats", owner);
    await seedFamilyMember(db, { familyId, userId: owner, displayName: "Owner", isAdmin: true });
    await seedFamilyMember(db, { familyId, userId: viewOnlyLowestId, displayName: "Viewer" });
    await db.admin.query(
      `INSERT INTO food.meal_plan_access (family_id, member_user_id, access_type)
       VALUES ($1, $2, 'view')`,
      [familyId, viewOnlyLowestId],
    );
    await seedFamilyMember(db, {
      familyId: otherFamilyId,
      userId: otherOwner,
      displayName: "Other",
      isAdmin: true,
    });
    sauce = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, {
        title: "Sauce",
        translations: {},
        steps: [prepStep("Chop onion", 30)],
      }),
    );
    dish = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, {
        title: "Dish",
        translations: {},
        steps: [prepStep("Serve", 10)],
        parts: [{ mealId: sauce.id }],
      }),
    );
    toast = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, { title: "Toast", translations: {} }),
    );
    await deliver();

    personalItemId = (
      await addMealPlanItem(db.db, personal, "2026-12-30", { mealId: dish.id, foodType: "dinner" })
    ).id;
    familyItemId = (
      await addMealPlanItem(db.db, family, "2026-12-30", {
        mealId: dish.id,
        foodType: "dinner",
        scope: "family",
      })
    ).id;
    otherFamilyItemId = (
      await addMealPlanItem(db.db, otherFamily, "2026-12-30", {
        mealId: dish.id,
        foodType: "lunch",
        scope: "family",
      })
    ).id;
    pastItemId = (
      await addMealPlanItem(db.db, personal, "2026-12-01", { mealId: dish.id, foodType: "dinner" })
    ).id;
    cookedItemId = (
      await addMealPlanItem(db.db, personal, "2026-12-31", { mealId: dish.id, foodType: "dinner" })
    ).id;
    await db.admin.query("UPDATE food.meal_plan_item SET status = 'cooked' WHERE id = $1", [
      cookedItemId,
    ]);
    unrelatedItemId = (
      await addMealPlanItem(db.db, personal, "2026-12-30", { mealId: toast.id, foodType: "dinner" })
    ).id;
  });

  const publishNewSauce = () =>
    publishFoodMealVersion(db.db, owner, sauce.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, {
        title: "Sauce",
        translations: {},
        steps: [prepStep("Chop onion", 30), prepStep("Mix", 5)],
      }),
    });

  it("refreshes the personal and family plan items with the new prep steps", async () => {
    await publishNewSauce();

    const errorSink = await deliver();

    expect(errorSink.list()).toEqual([]);
    expect(await versionOf(personalItemId)).toBe(2);
    expect(await versionOf(familyItemId)).toBe(2);
    expect(await versionOf(otherFamilyItemId)).toBe(2);
    expect(await labelsOfLatestUpdate(personalItemId)).toEqual(["Chop onion", "Mix", "Serve"]);
    expect(await updatedEventsOf(familyItemId)).toEqual([
      expect.objectContaining({ family_id: familyId }),
    ]);
    expect(await updatedEventsOf(otherFamilyItemId)).toEqual([
      expect.objectContaining({ family_id: otherFamilyId }),
    ]);
  });

  it("refreshes the family item as an editor even when a view-only member has the lowest id", async () => {
    await publishNewSauce();

    const errorSink = await deliver();

    expect(errorSink.list()).toEqual([]);
    expect(await versionOf(familyItemId)).toBe(2);
    expect(await labelsOfLatestUpdate(familyItemId)).toEqual(["Chop onion", "Mix", "Serve"]);
  });

  it("leaves past, cooked and unrelated plan items unchanged", async () => {
    await publishNewSauce();

    await deliver();

    expect(await versionOf(pastItemId)).toBe(1);
    expect(await versionOf(cookedItemId)).toBe(1);
    expect(await versionOf(unrelatedItemId)).toBe(1);
    expect(await updatedEventsOf(pastItemId)).toEqual([]);
    expect(await updatedEventsOf(cookedItemId)).toEqual([]);
    expect(await updatedEventsOf(unrelatedItemId)).toEqual([]);
  });

  it("handles a repeated delivery of the same publish without an error", async () => {
    await publishNewSauce();
    await deliver();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    const errorSink = await deliver();

    expect(errorSink.list()).toEqual([]);
    expect(await labelsOfLatestUpdate(personalItemId)).toEqual(["Chop onion", "Mix", "Serve"]);
  });
});
