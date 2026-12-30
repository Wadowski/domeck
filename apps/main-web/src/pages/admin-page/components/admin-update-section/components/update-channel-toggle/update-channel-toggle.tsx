// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webSystemClient } from "../../../../../../api/web-api-client.js";
import { UpdateToggleRow } from "../update-toggle-row/update-toggle-row.js";
import type { UpdateChannelToggleProps } from "./types.js";

export const UpdateChannelToggle = ({ channel, disabled, onSaved }: UpdateChannelToggleProps) => (
  <UpdateToggleRow
    testId="admin-update-channel-toggle"
    icon="science"
    labelTextId="admin.update.channelToggle"
    helpTextId="admin.update.channelHelp"
    value={channel === "candidate"}
    disabled={disabled}
    onSave={async (next) => {
      const saved = await webSystemClient.setReleaseChannel(next ? "candidate" : "stable");
      await onSaved();
      return saved.channel === "candidate";
    }}
  />
);
