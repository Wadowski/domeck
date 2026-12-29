// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { writeReleaseChannel } from "../../infrastructure/update-settings/write-release-channel.js";
import type { ReleaseChannel } from "@offgrid/contracts";
import type { SystemChannelSetting, UpdateDependencies } from "../../types.js";
import { assertInstanceAdmin } from "./assert-instance-admin.js";

export const setReleaseChannel = async (
  deps: UpdateDependencies,
  userId: string,
  channel: ReleaseChannel,
): Promise<SystemChannelSetting> => {
  await assertInstanceAdmin(deps.isInstanceAdmin, userId);
  await writeReleaseChannel(deps.db, channel);
  return { channel };
};
