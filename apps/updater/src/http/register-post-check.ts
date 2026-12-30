// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { checkForUpdate } from "../release/check-for-update.js";
import type { UpdaterServices } from "../types.js";
import { checkBodySchema } from "./check-body-schema.js";
import { loadReleaseContext } from "../release/load-release-context.js";

export const registerPostCheck = (app: FastifyInstance, services: UpdaterServices): void => {
  app.post("/check", async (request, reply) => {
    const body = checkBodySchema.safeParse(request.body);
    if (!body.success) {
      return reply.code(400).send({ error: "invalid_request" });
    }
    const channel = body.data?.channel ?? "stable";
    const context = await loadReleaseContext(services, null, channel);
    if (!context.ok) {
      return reply.code(context.statusCode).send({ error: context.error });
    }
    const check = checkForUpdate(context.currentVersion, context.manifest);
    return reply.code(200).send(channel === "candidate" ? { ...check, channel } : check);
  });
};
