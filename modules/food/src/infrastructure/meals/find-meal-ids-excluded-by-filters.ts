// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { MealSearchInput } from "../../types.js";
import { findIncludingMealIds } from "./find-including-meal-ids.js";

export const findMealIdsExcludedByFilters = async (
  db: ModuleDatabase,
  input: MealSearchInput,
): Promise<string[]> => {
  const allergenCodes = input.excludedAllergenCodes ?? [];
  const dietTypeCodes = input.dietTypeCodes ?? [];
  const seeds = await Promise.all([
    ...(allergenCodes.length === 0
      ? []
      : [
          db.foodMeal.findMany({
            where: {
              currentVersion: {
                ingredients: {
                  some: {
                    ingredient: {
                      allergens: { some: { allergenCode: { in: [...allergenCodes] } } },
                    },
                  },
                },
              },
            },
            select: { id: true },
          }),
        ]),
    ...dietTypeCodes.map((dietTypeCode) =>
      db.foodMeal.findMany({
        where: {
          currentVersion: {
            ingredients: {
              some: { ingredient: { dietTypes: { none: { dietTypeCode } } } },
            },
          },
        },
        select: { id: true },
      }),
    ),
  ]);
  const seedIds = [...new Set(seeds.flat().map((row) => row.id))];
  return [...(await findIncludingMealIds(db, seedIds))];
};
