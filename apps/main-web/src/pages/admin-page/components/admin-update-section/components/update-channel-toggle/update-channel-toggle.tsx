// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, IconTile, MaterialIcon, Text } from "@offgrid/ui";
import { useState } from "react";
import { webSystemClient } from "../../../../../../api/web-api-client.js";
import { settingsIconColors } from "../../../../../settings-page/components/settings-link-row/styles.js";
import {
  adminNoticeStyle,
  adminRowMainStyle,
  adminRowStyle,
  adminRowTextStyle,
} from "../../../../styles.js";
import { channelTextStyle } from "./styles.js";
import type { UpdateChannelToggleProps } from "./types.js";

export const UpdateChannelToggle = ({ channel, disabled, onSaved }: UpdateChannelToggleProps) => {
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const handleToggle = async (candidates: boolean) => {
    setSaveFailed(false);
    setSaving(true);
    try {
      await webSystemClient.setReleaseChannel(candidates ? "candidate" : "stable");
      await onSaved();
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div style={adminRowStyle(false)}>
        <div style={adminRowMainStyle}>
          <IconTile size="2rem" {...settingsIconColors("accent")}>
            <MaterialIcon name="science" size="19px" color="currentColor" />
          </IconTile>
          <div style={adminRowTextStyle}>
            <Checkbox
              data-testid="admin-update-channel-toggle"
              checked={channel === "candidate"}
              disabled={disabled || saving}
              onChange={(event) => void handleToggle(event.target.checked)}
              label={<Text variant="label" textId="admin.update.channelToggle" />}
            />
            <div style={channelTextStyle}>
              <Text variant="status" textId="admin.update.channelHelp" />
            </div>
          </div>
        </div>
      </div>
      {saveFailed && (
        <div style={adminNoticeStyle}>
          <Text variant="error" textId="admin.saveFailed" />
        </div>
      )}
    </>
  );
};
