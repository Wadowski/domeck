// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReleaseChannel } from "@domeck/contracts";
import type { ModuleDatabase } from "@domeck/db";
import { UPDATE_SETTINGS_KEY } from "../../constants.js";
import type { UpdateCheckRecord } from "../../types.js";

export const writeUpdateCheck = async (
  db: ModuleDatabase,
  releaseChannel: ReleaseChannel,
  check: UpdateCheckRecord,
): Promise<void> => {
  const columns = {
    latestVersion: check.latestVersion,
    updateAvailable: check.updateAvailable,
    updateAllowed: check.updateAllowed,
    checkedAt: check.checkedAt,
  };
  await db.systemUpdateSettings.updateMany({
    where: { settingKey: UPDATE_SETTINGS_KEY, releaseChannel },
    data: columns,
  });
};
