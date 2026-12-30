// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { CheckErrorTextId } from "./types.js";

export const describeCheckError = (error: unknown): CheckErrorTextId =>
  error instanceof ApiError && error.code === "UPDATER_OUTDATED"
    ? "admin.update.errors.updaterOutdated"
    : "admin.update.checkFailed";
