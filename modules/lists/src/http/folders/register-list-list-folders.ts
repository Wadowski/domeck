// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listFolderListQuerySchema, listFolderListSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListFolders } from "../../application/folders/list-list-folders.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { toListFolder } from "./to-list-folder.js";

export const registerListListFolders = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/list-folders",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = listFolderListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const folders = await listListFolders(
        context.db,
        toActor(context, request, userId),
        query.data.trashed,
      );
      return reply.send(listFolderListSchema.parse({ items: folders.map(toListFolder) }));
    }),
  );
};
