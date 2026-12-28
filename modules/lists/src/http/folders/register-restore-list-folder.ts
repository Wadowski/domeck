// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listFolderParamsSchema, listFolderSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { restoreListFolder } from "../../application/folders/restore-list-folder.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListFolderFailure } from "./send-list-folder-failure.js";
import { toListFolder } from "./to-list-folder.js";

export const registerRestoreListFolder = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.post(
    "/list-folders/:id/restore",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await restoreListFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendListFolderFailure(reply, outcome);
      }
      return reply.send(listFolderSchema.parse(toListFolder(outcome.value)));
    }),
  );
};
