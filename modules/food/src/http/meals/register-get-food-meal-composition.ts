// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealCompositionSchema, foodMealVersionParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getFoodMealComposition } from "../../application/meals/get-food-meal-composition.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";

export const registerGetFoodMealComposition = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meals/:id/versions/:v/composition",
    withUser(context.currentUserId, async (request, reply) => {
      const params = foodMealVersionParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const groups = await getFoodMealComposition(
          context.db,
          params.data.id,
          params.data.v,
          parseRequestedLocale(request.headers["accept-language"]),
        );
        return reply.send(foodMealCompositionSchema.parse({ groups }));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
