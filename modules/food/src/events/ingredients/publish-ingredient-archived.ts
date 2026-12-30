// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ingredientArchivedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { IngredientRecord } from "../../types.js";
import { toIngredientArchivedPayload } from "./to-ingredient-archived-payload.js";

export const publishIngredientArchived = (
  tx: ModuleTransaction,
  actorUserId: string,
  ingredient: IngredientRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    ingredientArchivedV1,
    { userId: actorUserId, familyId: null, sourceVersion: ingredient.version },
    toIngredientArchivedPayload(ingredient),
  );
