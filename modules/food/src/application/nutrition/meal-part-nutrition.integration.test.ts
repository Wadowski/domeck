// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealRecord, MealVersionContent } from "../../types.js";
import { createFoodIngredient } from "../ingredients/create-food-ingredient.js";
import { updateFoodIngredient } from "../ingredients/update-food-ingredient.js";
import { createFoodMeal } from "../meals/create-food-meal.js";
import { publishFoodMealVersion } from "../meals/publish-food-meal-version.js";
import { searchFoodMeals } from "../meals/search-food-meals.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMealVersionNutrition } from "./get-food-meal-version-nutrition.js";
import { recomputeNutritionForIngredient } from "./recompute-nutrition-for-ingredient.js";

describe("meal part nutrition", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  const owner = randomUUID();
  let oatsId: string;
  let milkId: string;
  let oatsVersion: number;

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    const oats = await createFoodIngredient(db.db, owner, {
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [{ code: "energy", amount: 100 }],
      allergenCodes: ["gluten"],
      dietTypeCodes: ["vegan"],
      translations: {},
    });
    oatsId = oats.id;
    oatsVersion = oats.version;
    milkId = (
      await createFoodIngredient(db.db, owner, {
        name: "Milk",
        categoryCode: "dairy",
        unit: "ml",
        nutrients: [{ code: "energy", amount: 50 }],
        allergenCodes: ["milk"],
        dietTypeCodes: ["vegetarian"],
        translations: {},
      })
    ).id;
  });

  const oatsLine = (quantity = 100) => ({
    ingredientId: oatsId,
    quantity,
    note: null,
    optional: false,
  });

  const createMeal = (title: string, overrides: Partial<MealVersionContent>): Promise<MealRecord> =>
    createFoodMeal(
      db.db,
      owner,
      buildMealContent(oatsId, { title, translations: {}, ...overrides }),
    );

  const energyOf = async (meal: MealRecord): Promise<number | undefined> =>
    (
      await getFoodMealVersionNutrition(db.db, owner, meal.id, meal.currentVersion.versionNumber)
    ).nutrients.find((nutrient) => nutrient.code === "energy")?.amountPerServing;

  it("scales nutrition of a part by its servings through three levels", async () => {
    const base = await createMeal("Base", { servings: 1, ingredients: [oatsLine(100)] });
    const middle = await createMeal("Middle", {
      servings: 2,
      ingredients: [],
      parts: [{ mealId: base.id, servings: 2 }],
    });
    const top = await createMeal("Top", {
      servings: 1,
      ingredients: [],
      parts: [{ mealId: middle.id, servings: 1 }],
    });

    expect(await energyOf(base)).toBe(100);
    expect(await energyOf(middle)).toBe(100);
    expect(await energyOf(top)).toBe(100);
  });

  it("carries allergens and diet types of parts into the parent", async () => {
    const base = await createMeal("Porridge", { servings: 1, ingredients: [oatsLine()] });
    const top = await createMeal("Breakfast", {
      servings: 1,
      ingredients: [{ ingredientId: milkId, quantity: 200, note: null, optional: false }],
      parts: [{ mealId: base.id }],
    });

    const nutrition = await getFoodMealVersionNutrition(
      db.db,
      owner,
      top.id,
      top.currentVersion.versionNumber,
    );

    expect(nutrition.allergenCodes).toEqual(["gluten", "milk"]);
    expect(nutrition.dietTypeCodes).toEqual([]);
  });

  it("updates the cached nutrition of a parent when a part is published", async () => {
    const base = await createMeal("Base", { servings: 1, ingredients: [oatsLine(100)] });
    const top = await createMeal("Top", {
      servings: 1,
      ingredients: [],
      parts: [{ mealId: base.id }],
    });
    expect(await energyOf(top)).toBe(100);

    await publishFoodMealVersion(db.db, owner, base.id, {
      basedOnVersion: base.currentVersion.versionNumber,
      content: buildMealContent(oatsId, {
        servings: 1,
        ingredients: [oatsLine(200)],
        translations: {},
      }),
    });

    expect(await energyOf(top)).toBe(200);
  });

  it("reaches a parent when an included ingredient changes", async () => {
    const base = await createMeal("Base", { servings: 1, ingredients: [oatsLine(100)] });
    const top = await createMeal("Top", {
      servings: 1,
      ingredients: [],
      parts: [{ mealId: base.id }],
    });
    expect(await energyOf(top)).toBe(100);

    await updateFoodIngredient(db.db, owner, oatsId, {
      version: oatsVersion,
      nutrients: [{ code: "energy", amount: 200 }],
    });
    await runAsActor(db.db, owner, (tx) => recomputeNutritionForIngredient(tx, oatsId));

    expect(await energyOf(top)).toBe(200);
  });

  it("finds meals through parts for diet and excluded allergen filters", async () => {
    await createMeal("Roll", { servings: 1, ingredients: [oatsLine()] });
    await createMeal("Lunch box", {
      servings: 1,
      ingredients: [{ ingredientId: milkId, quantity: 100, note: null, optional: false }],
      parts: [{ mealId: (await createMeal("Bun", { servings: 1, ingredients: [oatsLine()] })).id }],
    });
    await createMeal("Milk shake", {
      servings: 1,
      ingredients: [{ ingredientId: milkId, quantity: 100, note: null, optional: false }],
    });

    const titles = (input: { dietTypeCodes?: string[]; excludedAllergenCodes?: string[] }) =>
      searchFoodMeals(db.db, owner, { includeArchived: false, limit: 20, ...input }).then((page) =>
        page.records.map((meal) => meal.currentVersion.title).sort(),
      );

    expect(await titles({ excludedAllergenCodes: ["gluten"] })).toEqual(["Milk shake"]);
    expect(await titles({ dietTypeCodes: ["vegan"] })).toEqual(["Bun", "Roll"]);
    expect(await titles({ dietTypeCodes: ["vegetarian"] })).toEqual(["Milk shake"]);
  });
});
