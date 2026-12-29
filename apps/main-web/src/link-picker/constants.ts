// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  LinkPickerSearchLabelTextId,
  LinkPickerTargetType,
  LinkPickerTypeTextId,
} from "./types.js";

export const LINK_PICKER_HEADING_ID = "link-picker-heading";

export const LINK_PICKER_SKELETON_ROWS = 4;

export const LINK_PICKER_ROW_ICON_SIZE = "20px";

export const LINK_PICKER_SEARCH_DEBOUNCE_MS = 250;

export const LINK_PICKER_SEARCH_LIMIT = 50;

export const LINK_PICKER_TARGET_TYPE_ORDER: readonly LinkPickerTargetType[] = [
  "calendar-event",
  "note",
  "list",
  "file",
  "meal",
];

export const LINK_PICKER_TYPE_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerTypeTextId>
> = {
  "calendar-event": "linkPicker.type.calendar-event",
  file: "linkPicker.type.file",
  list: "linkPicker.type.list",
  meal: "linkPicker.type.meal",
  note: "linkPicker.type.note",
};

export const LINK_PICKER_SEARCH_LABEL_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerSearchLabelTextId>
> = {
  "calendar-event": "linkPicker.searchLabel.calendar-event",
  file: "linkPicker.searchLabel.file",
  list: "linkPicker.searchLabel.list",
  meal: "linkPicker.searchLabel.meal",
  note: "linkPicker.searchLabel.note",
};
