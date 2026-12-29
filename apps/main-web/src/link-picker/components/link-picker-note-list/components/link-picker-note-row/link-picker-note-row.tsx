// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon } from "@offgrid/ui";
import { LINK_PICKER_ROW_ICON_SIZE } from "../../../../constants.js";
import { LinkPickerRow } from "../../../link-picker-row/link-picker-row.js";
import type { LinkPickerNoteRowProps } from "./types.js";

export const LinkPickerNoteRow = ({
  row,
  captionTextId,
  disabled,
  onChoose,
}: LinkPickerNoteRowProps) => (
  <LinkPickerRow
    id={row.id}
    title={row.title}
    captionTextId={captionTextId}
    icon={
      <MaterialIcon
        name="sticky_note_2"
        size={LINK_PICKER_ROW_ICON_SIZE}
        color={cssVar("app-notes-to")}
      />
    }
    linked={row.linked}
    disabled={disabled}
    onChoose={onChoose}
  />
);
