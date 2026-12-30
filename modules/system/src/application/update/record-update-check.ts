// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readUpdateSettings } from "../../infrastructure/update-settings/read-update-settings.js";
import { writeUpdateCheck } from "../../infrastructure/update-settings/write-update-check.js";
import { UpdaterOutdatedError } from "../errors/updater-outdated-error.js";
import type { UpdateDependencies, UpdaterCheck } from "../../types.js";

export const recordUpdateCheck = async (
  deps: UpdateDependencies,
): Promise<Omit<UpdaterCheck, "channel"> & { readonly checkedAt: Date }> => {
  const { releaseChannel } = await readUpdateSettings(deps.db);
  const { channel, ...check } = await deps.updater.checkForUpdate(releaseChannel);
  if (releaseChannel === "candidate" && channel !== "candidate") {
    throw new UpdaterOutdatedError();
  }
  const checkedAt = new Date();
  await writeUpdateCheck(deps.db, releaseChannel, { ...check, checkedAt });
  return { ...check, checkedAt };
};
