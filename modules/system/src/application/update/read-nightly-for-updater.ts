// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { readUpdateSettings } from "../../infrastructure/update-settings/read-update-settings.js";
import type { UpdaterNightlySetting } from "../../types.js";

export const readNightlyForUpdater = async (
  db: ModuleDatabase,
  acceptsCandidate: boolean,
): Promise<UpdaterNightlySetting> => {
  const settings = await readUpdateSettings(db);
  const enabled = settings.nightlyEnabled;
  return acceptsCandidate && settings.releaseChannel === "candidate"
    ? { enabled, channel: settings.releaseChannel }
    : { enabled };
};
