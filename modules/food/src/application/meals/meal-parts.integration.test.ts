// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealRecord, MealVersionContent } from "../../types.js";
import { MealPartArchivedError } from "../errors/meal-part-archived-error.js";
import { MealPartCycleError } from "../errors/meal-part-cycle-error.js";
import { MealPartUnknownError } from "../errors/meal-part-unknown-error.js";
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { forkFoodMealVersion } from "./fork-food-meal-version.js";
import { getFoodMeal } from "./get-food-meal.js";
import { publishFoodMealVersion } from "./publish-food-meal-version.js";

describe("meal parts", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    ingredientId = await createTestIngredient(db);
  });

  const createMeal = (title: string, overrides: Partial<MealVersionContent> = {}) =>
    createFoodMeal(db.db, owner, buildMealContent(ingredientId, { title, ...overrides }));

  const publishMeal = (
    meal: MealRecord,
    basedOnVersion: number,
    overrides: Partial<MealVersionContent> = {},
  ) =>
    publishFoodMealVersion(db.db, owner, meal.id, {
      basedOnVersion,
      content: buildMealContent(ingredientId, overrides),
    });

  it("uses the part's current servings when none is given and keeps a meal made only of parts", async () => {
    const sauce = await createMeal("Sauce", { servings: 2 });

    const parent = await createMeal("Parent", {
      ingredients: [],
      parts: [{ mealId: sauce.id }],
    });

    expect(parent.currentVersion.parts).toEqual([
      {
        mealId: sauce.id,
        servings: 2,
        mealServings: 2,
        title: "Sauce",
        translations: { pl: { title: "Owsianka", description: null } },
        archived: false,
      },
    ]);
  });

  it("refuses a meal that includes itself", async () => {
    const meal = await createMeal("Solo");

    await expect(publishMeal(meal, 1, { parts: [{ mealId: meal.id }] })).rejects.toBeInstanceOf(
      MealPartCycleError,
    );
  });

  it("refuses a loop that closes through five levels", async () => {
    const level5 = await createMeal("Level 5");
    const level4 = await createMeal("Level 4", { parts: [{ mealId: level5.id }] });
    const level3 = await createMeal("Level 3", { parts: [{ mealId: level4.id }] });
    const level2 = await createMeal("Level 2", { parts: [{ mealId: level3.id }] });
    const level1 = await createMeal("Level 1", { parts: [{ mealId: level2.id }] });

    await expect(publishMeal(level5, 1, { parts: [{ mealId: level1.id }] })).rejects.toBeInstanceOf(
      MealPartCycleError,
    );
  });

  it("lets only one of two publishes that would close a loop succeed", async () => {
    const first = await createMeal("First");
    const second = await createMeal("Second");

    const outcomes = await Promise.allSettled([
      publishMeal(first, 1, { parts: [{ mealId: second.id }] }),
      publishMeal(second, 1, { parts: [{ mealId: first.id }] }),
    ]);

    expect(outcomes.filter((outcome) => outcome.status === "fulfilled")).toHaveLength(1);
    const rejected = outcomes.find((outcome) => outcome.status === "rejected");
    expect(rejected?.status === "rejected" && rejected.reason).toBeInstanceOf(MealPartCycleError);
  });

  it("allows the loop again once the link is removed", async () => {
    const first = await createMeal("First");
    const second = await createMeal("Second");
    await publishMeal(first, 1, { parts: [{ mealId: second.id }] });
    await publishMeal(first, 2, { parts: [] });

    await expect(publishMeal(second, 1, { parts: [{ mealId: first.id }] })).resolves.toMatchObject({
      versionNumber: 2,
    });
  });

  it("refuses a new part that is archived", async () => {
    const sauce = await createMeal("Sauce");
    await archiveFoodMeal(db.db, owner, sauce.id);

    await expect(createMeal("Parent", { parts: [{ mealId: sauce.id }] })).rejects.toBeInstanceOf(
      MealPartArchivedError,
    );
  });

  it("keeps an archived part that the current version already has", async () => {
    const sauce = await createMeal("Sauce");
    const parent = await createMeal("Parent", { parts: [{ mealId: sauce.id }] });
    await archiveFoodMeal(db.db, owner, sauce.id);

    const published = await publishMeal(parent, 1, { parts: [{ mealId: sauce.id }] });

    expect(published.parts).toEqual([
      expect.objectContaining({ mealId: sauce.id, archived: true }),
    ]);
  });

  it("refuses a part that does not exist", async () => {
    await expect(
      createMeal("Parent", { parts: [{ mealId: randomUUID() }] }),
    ).rejects.toBeInstanceOf(MealPartUnknownError);
  });

  it("copies the parts into a fork", async () => {
    const sauce = await createMeal("Sauce");
    const parent = await createMeal("Parent", { parts: [{ mealId: sauce.id, servings: 1 }] });

    const fork = await forkFoodMealVersion(db.db, owner, parent.id, 1);

    expect(fork.currentVersion.parts).toEqual([
      expect.objectContaining({ mealId: sauce.id, servings: 1 }),
    ]);
  });

  it("shows the new title of a part once the part is published again", async () => {
    const sauce = await createMeal("Sauce");
    const parent = await createMeal("Parent", { parts: [{ mealId: sauce.id }] });
    await publishMeal(sauce, 1, { title: "Better sauce" });

    const reloaded = await getFoodMeal(db.db, parent.id);

    expect(reloaded.currentVersion.parts[0]?.title).toBe("Better sauce");
  });
});
