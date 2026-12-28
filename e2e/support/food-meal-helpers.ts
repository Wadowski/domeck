// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type APIResponse } from "@playwright/test";
import type { SignedInPerson } from "./factories/notifications.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { MealDraftThroughApi } from "./types.js";

export const MEALS_PATH = "/api/food/meals";

export const bearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

export const personOf = (world: ScenarioWorld, key: "food" | "foodOther"): SignedInPerson => {
  const person = world.people?.[key];
  if (person === undefined) {
    throw new Error(`No signed-in person "${key}" is known in this scenario.`);
  }
  return person;
};

export const recordResponse = async (
  world: ScenarioWorld,
  response: APIResponse,
): Promise<void> => {
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
};

export const knownMeal = (world: ScenarioWorld): { id: string; versionNumber: number } => {
  if (world.foodMeal === undefined) {
    throw new Error("No meal was created in this scenario.");
  }
  return world.foodMeal;
};

const mealIdsByTitle = new WeakMap<ScenarioWorld, Map<string, string>>();

export const rememberMealId = (world: ScenarioWorld, title: string, id: string): void => {
  const titles = mealIdsByTitle.get(world) ?? new Map<string, string>();
  titles.set(title, id);
  mealIdsByTitle.set(world, titles);
  world.foodMealIds = [...(world.foodMealIds ?? []), id];
};

export const mealIdByTitle = (world: ScenarioWorld, title: string): string => {
  const id = mealIdsByTitle.get(world)?.get(title);
  if (id === undefined) {
    throw new Error(`No meal "${title}" was created in this scenario.`);
  }
  return id;
};

export const createFoodIngredient = async (
  world: ScenarioWorld,
  name: string,
  extra: Record<string, unknown> = {},
): Promise<string> => {
  const response = await world.api.post("/api/food/ingredients", {
    headers: bearer(personOf(world, "food")),
    data: { name, categoryCode: "grains", unit: "g", ...extra },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(201);
  return ((await response.json()) as { id: string }).id;
};

export const createMealThroughApi = async (
  world: ScenarioWorld,
  draft: MealDraftThroughApi,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(MEALS_PATH, {
      headers: bearer(personOf(world, "food")),
      data: { servings: 2, ...draft, ingredients: draft.ingredients ?? [] },
      failOnStatusCode: false,
    }),
  );
  const body = world.response?.body as { id?: string } | undefined;
  expect(world.response?.status, JSON.stringify(body)).toBe(201);
  rememberMealId(world, draft.title, body?.id ?? "");
  world.foodMeal = { id: body?.id ?? "", versionNumber: 1 };
};
