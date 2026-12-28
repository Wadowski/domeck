// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listParamsSchema, listSchema, moveListToFolderRequestSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { moveListToFolder } from "../../application/move-list-to-folder.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toList } from "./to-list.js";

export const registerMoveListToFolder = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.put(
    "/lists/:id/folder",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = moveListToFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await moveListToFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data.folderId,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      return reply.send(listSchema.parse(toList(outcome.value)));
    }),
  );
};
