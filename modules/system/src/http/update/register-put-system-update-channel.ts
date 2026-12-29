// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { systemRoutes, systemUpdateChannelSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setReleaseChannel } from "../../application/update/set-release-channel.js";
import type { SystemUpdateRouteContext } from "../../types.js";
import { sendUpdateError } from "./send-update-error.js";

export const registerPutSystemUpdateChannel = (
  api: FastifyInstance,
  context: SystemUpdateRouteContext,
): void => {
  api.put(
    systemRoutes.updateChannel,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = systemUpdateChannelSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        return reply
          .code(200)
          .send(await setReleaseChannel(context.deps, userId, body.data.channel));
      } catch (error) {
        return sendUpdateError(reply, error);
      }
    }),
  );
};
