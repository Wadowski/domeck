// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, IconTile, MaterialIcon, Text } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { settingsIconColors } from "../../../../../settings-page/components/settings-link-row/styles.js";
import {
  adminNoticeStyle,
  adminRowMainStyle,
  adminRowStyle,
  adminRowTextStyle,
} from "../../../../styles.js";
import { toggleTextStyle } from "./styles.js";
import type { UpdateToggleRowProps } from "./types.js";

export const UpdateToggleRow = ({
  testId,
  icon,
  labelTextId,
  helpTextId,
  value,
  disabled,
  onSave,
}: UpdateToggleRowProps) => {
  const [checked, setChecked] = useState(value);
  const [confirmed, setConfirmed] = useState(value);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setChecked(value);
    setConfirmed(value);
  }, [value]);

  const handleToggle = async (next: boolean) => {
    setSaveFailed(false);
    setSaving(true);
    setChecked(next);
    try {
      const saved = await onSave(next);
      setConfirmed(saved);
      setChecked(saved);
    } catch {
      setChecked(confirmed);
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
            <MaterialIcon name={icon} size="19px" color="currentColor" />
          </IconTile>
          <div style={adminRowTextStyle}>
            <Checkbox
              data-testid={testId}
              checked={checked}
              disabled={disabled || saving}
              onChange={(event) => void handleToggle(event.target.checked)}
              label={<Text variant="label" textId={labelTextId} />}
            />
            <div style={toggleTextStyle}>
              <Text variant="status" textId={helpTextId} />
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
