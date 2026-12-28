// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { ListsRouteContext } from "../../types.js";
import { registerCreateListFolder } from "./register-create-list-folder.js";
import { registerListListFolders } from "./register-list-list-folders.js";
import { registerRenameListFolder } from "./register-rename-list-folder.js";
import { registerRestoreListFolder } from "./register-restore-list-folder.js";
import { registerTrashListFolder } from "./register-trash-list-folder.js";

export const registerListFoldersRoutes = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  registerListListFolders(api, context);
  registerCreateListFolder(api, context);
  registerRenameListFolder(api, context);
  registerTrashListFolder(api, context);
  registerRestoreListFolder(api, context);
};
