// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { NewFolderDialog as SharedNewFolderDialog } from "../../../../forms/new-folder-dialog/new-folder-dialog.js";
import { useCreateNoteFolder } from "../../../../notes/use-create-note-folder.js";
import type { NoteOwner } from "../../../../notes/types.js";
import { FolderDestination } from "./components/folder-destination/folder-destination.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({
  owner,
  parentId,
  parentName,
  destination,
  onCreated,
  onClose,
}: NewFolderDialogProps) => {
  const [chosenOwner, setChosenOwner] = useState<NoteOwner>(owner);
  const isInitialOwner = chosenOwner === owner;
  const { status, errorTextId, create } = useCreateNoteFolder(
    chosenOwner,
    isInitialOwner ? parentId : null,
    () => onCreated(chosenOwner),
  );

  return (
    <SharedNewFolderDialog
      status={status}
      errorTextId={errorTextId}
      create={create}
      onClose={onClose}
      testId="notes-new-folder-dialog"
      headingId="notes-new-folder-heading"
      description={
        <FolderDestination
          destination={destination}
          chosenOwner={chosenOwner}
          parentName={isInitialOwner ? parentName : null}
          disabled={status === "submitting"}
          onOwnerChange={setChosenOwner}
        />
      }
    />
  );
};
