// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal composition route", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  let oatsId: string;
  let milkId: string;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createFoodTestApp(db);
    oatsId = await createTestIngredient(db, "Oats", owner);
    milkId = await createTestIngredient(db, "Milk", owner);
  });

  afterEach(async () => {
    await app.close();
  });

  const call = (url: string, language?: string) =>
    app.inject({
      method: "GET",
      url,
      headers: {
        "x-user-id": owner,
        ...(language === undefined ? {} : { "accept-language": language }),
      },
    });

  const createMeal = async (overrides: Record<string, unknown>) => {
    const response = await app.inject({
      method: "POST",
      url: "/food/meals",
      headers: { "x-user-id": owner },
      payload: {
        title: "Meal",
        description: null,
        servings: 1,
        prepMinutes: null,
        difficulty: null,
        ingredients: [],
        steps: [],
        translations: {},
        ...overrides,
      },
    });
    return response.json<{ id: string }>();
  };

  it("lists the part's groups first, scaled by the parts' servings, with the meal's own group last", async () => {
    const sauce = await createMeal({
      title: "Sauce",
      ingredients: [{ ingredientId: oatsId, quantity: 50, note: null, optional: false }],
      translations: { pl: { title: "Sos" } },
    });
    const dish = await createMeal({
      title: "Dish",
      ingredients: [{ ingredientId: milkId, quantity: 25, note: null, optional: false }],
      parts: [{ mealId: sauce.id, servings: 2 }],
    });

    const response = await call(`/food/meals/${dish.id}/versions/1/composition`, "pl");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      groups: [
        {
          mealId: sauce.id,
          title: "Sos",
          own: false,
          ingredients: [{ ingredientId: oatsId, quantity: 100, note: null, optional: false }],
          steps: [],
        },
        {
          mealId: dish.id,
          title: "Dish",
          own: true,
          ingredients: [{ ingredientId: milkId, quantity: 25, note: null, optional: false }],
          steps: [],
        },
      ],
    });
  });

  it("returns not found for an unknown version", async () => {
    const response = await call(`/food/meals/${randomUUID()}/versions/1/composition`);

    expect(response.statusCode).toBe(404);
  });
});
