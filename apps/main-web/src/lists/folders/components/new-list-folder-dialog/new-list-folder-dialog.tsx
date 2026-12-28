// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { NewFolderDialog } from "../../../../forms/new-folder-dialog/new-folder-dialog.js";
import { useCreateListFolder } from "../../use-create-list-folder.js";
import type { NewListFolderDialogProps } from "./types.js";

export const NewListFolderDialog = ({ target, onClose }: NewListFolderDialogProps) => {
  const { status, errorTextId, create } = useCreateListFolder(
    target.familyId,
    target.parent?.id ?? null,
  );

  const destination =
    target.parent === null ? (
      <Text variant="caption" textId="lists.folders.inRoot" values={{ owner: target.ownerName }} />
    ) : (
      <Text
        variant="caption"
        textId="lists.folders.inFolderOfOwner"
        values={{ name: target.parent.name, owner: target.ownerName }}
      />
    );

  return (
    <NewFolderDialog
      status={status}
      errorTextId={errorTextId}
      create={create}
      onClose={onClose}
      testId="lists-new-folder-dialog"
      headingId="lists-new-folder-heading"
      description={destination}
    />
  );
};
