// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../../../../files/components/confirm-dialog/confirm-dialog.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { useDeleteListFolder } from "../../use-delete-list-folder.js";
import type { DeleteListFolderDialogProps } from "./types.js";

export const DeleteListFolderDialog = ({ folder, onClose }: DeleteListFolderDialogProps) => {
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const { status, remove } = useDeleteListFolder();

  const confirm = async () => {
    if (await remove(folder.id)) {
      onClose();
    }
  };

  return (
    <ConfirmDialog
      testIdPrefix="delete-list-folder"
      titleTextId="lists.folders.delete.title"
      bodyTextId="lists.folders.delete.body"
      bodyValues={{}}
      noteTextId={null}
      cancelTextId="lists.folders.delete.cancel"
      confirmTextId="lists.folders.delete.confirm"
      narrow={narrow}
      pending={status === "saving"}
      errorTextId={null}
      onCancel={onClose}
      onConfirm={() => void confirm()}
    />
  );
};
