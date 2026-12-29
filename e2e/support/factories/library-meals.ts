// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { bearer } from "../family-sessions.js";
import type { ScenarioWorld } from "../fixtures.js";
import { linkScenario } from "../link-scenario.js";
import { sessionOf } from "./calendar-events.js";

const createdIdOf = async (
  world: ScenarioWorld,
  who: string,
  path: string,
  data: Record<string, unknown>,
): Promise<string> => {
  const response = await world.api.post(path, {
    headers: bearer(await sessionOf(world, who)),
    data,
    failOnStatusCode: false,
  });
  expect(response.status(), `${who} could not post to ${path}`).toBe(201);
  return ((await response.json()) as { id: string }).id;
};

export const createLibraryMeal = async (
  world: ScenarioWorld,
  who: string,
  title: string,
): Promise<void> => {
  const ingredientId = await createdIdOf(world, who, "/api/food/ingredients", {
    name: `${title} oats`,
    categoryCode: "grains",
    unit: "g",
  });
  const mealId = await createdIdOf(world, who, "/api/food/meals", {
    title,
    servings: 2,
    ingredients: [{ ingredientId, quantity: 50 }],
  });
  linkScenario(world).mealIds.set(title, mealId);
};
