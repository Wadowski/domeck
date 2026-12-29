// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReleaseChannel } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { UPDATE_SETTINGS_KEY } from "../../constants.js";

export const writeReleaseChannel = async (
  db: ModuleDatabase,
  releaseChannel: ReleaseChannel,
): Promise<void> => {
  const columns = {
    releaseChannel,
    latestVersion: null,
    updateAvailable: null,
    updateAllowed: null,
    checkedAt: null,
  };
  await db.systemUpdateSettings.upsert({
    where: { settingKey: UPDATE_SETTINGS_KEY },
    create: { settingKey: UPDATE_SETTINGS_KEY, ...columns },
    update: columns,
  });
};
