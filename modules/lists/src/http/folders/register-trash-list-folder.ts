// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listFolderParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { trashListFolder } from "../../application/folders/trash-list-folder.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListFolderFailure } from "./send-list-folder-failure.js";

export const registerTrashListFolder = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.delete(
    "/list-folders/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await trashListFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendListFolderFailure(reply, outcome);
      }
      return reply.code(204).send();
    }),
  );
};
