// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createListFolderRequestSchema, listFolderSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createListFolder } from "../../application/folders/create-list-folder.js";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import { ownerForScope } from "../../domain/owner-for-scope.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListFolderFailure } from "./send-list-folder-failure.js";
import { toListFolder } from "./to-list-folder.js";

export const registerCreateListFolder = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.post(
    "/list-folders",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createListFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const actor = toActor(context, request, userId);
      const owner = ownerForScope(body.data.scope, actor);
      if (owner === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      const outcome = await createListFolder(context.db, actor, owner, body.data);
      if (outcome.outcome !== "found") {
        return sendListFolderFailure(reply, outcome);
      }
      return reply.code(201).send(listFolderSchema.parse(toListFolder(outcome.value)));
    }),
  );
};
