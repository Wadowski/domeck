// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendAccessDenied, sendNotFound } from "@domeck/http";
import type { FastifyReply } from "fastify";
import type { NoteShareRemovalOutcome } from "../../types.js";

export const sendRemoveNoteShareOutcome = (
  reply: FastifyReply,
  outcome: NoteShareRemovalOutcome,
) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  return reply.code(204).send();
};
