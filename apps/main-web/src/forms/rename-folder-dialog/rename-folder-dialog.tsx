// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { DiscardChangesDialog } from "../discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../discard-changes-dialog/use-discard-guard.js";
import { RENAME_ENTRY_FORM_COPY } from "../folder-form/constants.js";
import { FolderForm } from "../folder-form/folder-form.js";
import type { RenameFolderDialogProps } from "./types.js";

export const RenameFolderDialog = ({
  folderName,
  status,
  errorTextId,
  rename,
  onClose,
}: RenameFolderDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dirty, setDirty] = useState(false);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = async (name: string) => {
    if (name === folderName) {
      onClose();
      return;
    }
    const renamed = await rename(name);
    if (renamed) {
      onClose();
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy="rename-folder-heading"
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="rename-folder-dialog"
      >
        <div>
          <div id="rename-folder-heading">
            <Text variant="subheading" textId="files.rename.headingFolder" />
          </div>
          <FolderForm
            copy={RENAME_ENTRY_FORM_COPY}
            initialName={folderName}
            status={status}
            errorTextId={errorTextId}
            onSubmit={submit}
            onCancel={onClose}
            onDirtyChange={setDirty}
          />
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
