// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import {
  FOLDER_NAME_TAKEN_MESSAGE,
  FOLDER_NOT_TRASHED_MESSAGE,
  FOLDER_TOO_DEEP_MESSAGE,
} from "../../constants.js";
import type { ListFolderFailureOutcome } from "../../types.js";

export const sendListFolderFailure = (reply: FastifyReply, failure: ListFolderFailureOutcome) => {
  if (failure.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (failure.outcome === "too-deep") {
    return sendError(reply, 400, "VALIDATION_FAILED", FOLDER_TOO_DEEP_MESSAGE);
  }
  if (failure.outcome === "not-trashed") {
    return sendError(reply, 409, "NOT_TRASHED", FOLDER_NOT_TRASHED_MESSAGE);
  }
  return sendError(reply, 409, "NAME_TAKEN", FOLDER_NAME_TAKEN_MESSAGE);
};
