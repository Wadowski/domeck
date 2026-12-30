// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemUpdatedV3 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayloadV3 } from "./to-meal-plan-item-payload-v3.js";

export const publishMealPlanItemUpdated = (
  tx: ModuleTransaction,
  item: MealPlanItemRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealPlanItemUpdatedV3,
    { ...item.owner, sourceVersion: item.version },
    toMealPlanItemPayloadV3(item),
  );
