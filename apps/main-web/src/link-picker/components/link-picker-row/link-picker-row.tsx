// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import {
  linkPickerRowContentStyle,
  linkPickerRowTextStyle,
  linkPickerRowTrailingStyle,
  linkPickerRowUnavailableStyle,
} from "./styles.js";
import type { LinkPickerRowProps } from "./types.js";

export const LinkPickerRow = ({
  id,
  title,
  captionTextId,
  icon,
  linked,
  disabled,
  onChoose,
}: LinkPickerRowProps) => {
  const unavailable = linked || disabled;

  return (
    <Button
      type="button"
      variant="ghost"
      align="start"
      fullWidth
      aria-disabled={unavailable}
      data-testid={`link-picker-row-${id}`}
      data-linked={linked}
      onClick={() => {
        if (!unavailable) {
          onChoose();
        }
      }}
    >
      <span
        style={{
          ...linkPickerRowContentStyle,
          ...(unavailable ? linkPickerRowUnavailableStyle : {}),
        }}
      >
        {icon}
        <span style={linkPickerRowTextStyle}>
          {title === "" ? (
            <Text variant="body" textId="linkPicker.untitled" />
          ) : (
            <Text variant="body" value={title} />
          )}
          {captionTextId === undefined ? null : <Text variant="caption" textId={captionTextId} />}
        </span>
        {linked ? (
          <span style={linkPickerRowTrailingStyle}>
            <Text variant="status" textId="linkPicker.alreadyLinked" />
          </span>
        ) : null}
      </span>
    </Button>
  );
};
