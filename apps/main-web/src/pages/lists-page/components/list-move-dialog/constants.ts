// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const LIST_MOVE_HEADING_ID = "list-move-heading";

export const LIST_MOVE_PERSONAL_KEY = "personal";

export const listMoveDialogLabels = {
  title: "lists.folders.move.title",
  hint: "lists.folders.move.hint",
  crossOwnerNotice: "lists.folders.move.crossOwnerNotice",
  cancel: "lists.folders.move.cancel",
  submit: "lists.folders.move.submit",
  personal: "lists.folders.move.personal",
  noFolder: "lists.folders.move.noFolder",
  folders: "lists.folders.move.folders",
} as const;

export const listMoveDialogTestIds = {
  dialog: "list-move-dialog",
  cancel: "list-move-cancel",
  submit: "list-move-submit",
} as const;
