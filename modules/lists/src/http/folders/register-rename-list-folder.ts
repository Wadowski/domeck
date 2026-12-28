// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  listFolderParamsSchema,
  listFolderSchema,
  renameListFolderRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { renameListFolder } from "../../application/folders/rename-list-folder.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListFolderFailure } from "./send-list-folder-failure.js";
import { toListFolder } from "./to-list-folder.js";

export const registerRenameListFolder = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.patch(
    "/list-folders/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = renameListFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await renameListFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data.name,
      );
      if (outcome.outcome !== "found") {
        return sendListFolderFailure(reply, outcome);
      }
      return reply.send(listFolderSchema.parse(toListFolder(outcome.value)));
    }),
  );
};
