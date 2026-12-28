// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listAssigneeListSchema, listParamsSchema, listsRoutes } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListAssignees } from "../../application/items/list-list-assignees.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toListMentionableList } from "./to-list-mentionable-list.js";

export const registerListListAssignees = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.get(
    listsRoutes.listAssignees,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listListAssignees(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendNotFound(reply);
      }
      return reply.send(listAssigneeListSchema.parse(toListMentionableList(outcome.value)));
    }),
  );
};
