// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealStep } from "../../types.js";
import { createFoodMeal } from "../meals/create-food-meal.js";
import { addMealPlanItem } from "./add-meal-plan-item.js";

const prepStep = (label: string, leadTimeMinutes: number): MealStep => ({
  instruction: `Do ${label}`,
  durationMinutes: null,
  prepLeadTimeMinutes: leadTimeMinutes,
  prepLabel: label,
});

describe("planned prep steps of meals with parts", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  const owner = randomUUID();
  const actor = { userId: owner, familyId: null };

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    ingredientId = await createTestIngredient(db, "Oats", owner);
  });

  const createMeal = (title: string, overrides: Parameters<typeof buildMealContent>[1] = {}) =>
    createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, { title, translations: {}, ...overrides }),
    );

  const planMeal = (mealId: string) =>
    addMealPlanItem(db.db, actor, "2026-12-30", { mealId, foodType: "dinner" });

  it("sends the part's prep steps before the meal's own, with flattened positions", async () => {
    const sauce = await createMeal("Sauce", { steps: [prepStep("Chop onion", 30)] });
    const dish = await createMeal("Dish", {
      steps: [prepStep("Serve", 10)],
      parts: [{ mealId: sauce.id }],
    });

    const item = await planMeal(dish.id);

    expect(item.prepSteps).toEqual([
      { position: 0, label: "Chop onion", leadTimeMinutes: 30, durationMinutes: null },
      { position: 1, label: "Serve", leadTimeMinutes: 10, durationMinutes: null },
    ]);
  });

  it("caps the prep steps sent with a plan item at 100, in step order", async () => {
    const steps = Array.from({ length: 120 }, (_, index) => prepStep(`Prep ${index}`, 5));
    const big = await createMeal("Big", { steps });

    const item = await planMeal(big.id);

    expect(item.prepSteps).toHaveLength(100);
    expect(item.prepSteps[0]).toMatchObject({ position: 0, label: "Prep 0" });
    expect(item.prepSteps[99]).toMatchObject({ position: 99, label: "Prep 99" });
  });

  it("keeps the own prep steps of a meal without parts unchanged", async () => {
    const plain = await createMeal("Plain", { steps: [prepStep("Soak", 60)] });

    const item = await planMeal(plain.id);

    expect(item.prepSteps).toEqual([
      { position: 0, label: "Soak", leadTimeMinutes: 60, durationMinutes: null },
    ]);
  });
});
