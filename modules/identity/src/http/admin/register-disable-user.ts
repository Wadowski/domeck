// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { adminRoutes } from "@domeck/contracts";
import { withUser } from "@domeck/http";
import type { FastifyInstance } from "fastify";
import type { IdentityRouteContext } from "../../types.js";
import { handleSetUserDisabled } from "./handle-set-user-disabled.js";

export const registerDisableUser = (api: FastifyInstance, context: IdentityRouteContext): void => {
  api.post(
    adminRoutes.disableUser,
    withUser(context.currentUserId, (request, reply, actorUserId) =>
      handleSetUserDisabled(request, reply, actorUserId, context, true),
    ),
  );
};
