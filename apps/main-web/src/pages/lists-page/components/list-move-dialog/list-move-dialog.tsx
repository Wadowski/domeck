// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MoveDialog } from "@offgrid/ui";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toOwnerFolders } from "../../../../lists/folders/to-owner-folders.js";
import { useMoveList } from "../../../../lists/folders/use-move-list.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import {
  LIST_MOVE_HEADING_ID,
  LIST_MOVE_PERSONAL_KEY,
  listMoveDialogLabels,
  listMoveDialogTestIds,
} from "./constants.js";
import { toListMoveSection } from "./to-list-move-section.js";
import type { ListMoveDialogProps } from "./types.js";

export const ListMoveDialog = ({
  listId,
  title,
  ownerFamilyId,
  familyName,
  folderId,
  narrow,
  onClose,
}: ListMoveDialogProps) => {
  const { folders } = useOutletContext<ListsOutletContext>();
  const { status, move } = useMoveList();
  const [selectedFolderId, setSelectedFolderId] = useState<string | null | undefined>(undefined);
  const selectionKey = ownerFamilyId ?? LIST_MOVE_PERSONAL_KEY;
  const hasChoice = selectedFolderId !== undefined;
  const canSubmit = hasChoice && selectedFolderId !== folderId && status !== "saving";
  const section = toListMoveSection(
    toOwnerFolders(folders.folders, ownerFamilyId),
    ownerFamilyId,
    familyName,
    folderId,
  );

  const submit = async () => {
    if (selectedFolderId === undefined) {
      return;
    }
    const moved = await move(listId, selectedFolderId, ownerFamilyId);
    if (moved) {
      onClose();
    }
  };

  return (
    <MoveDialog
      labels={listMoveDialogLabels}
      testIds={listMoveDialogTestIds}
      headingId={LIST_MOVE_HEADING_ID}
      titleValue={title}
      narrow={narrow}
      dismissOnBackdropClick={status !== "saving"}
      sections={[section]}
      selection={
        selectedFolderId === undefined ? null : { key: selectionKey, folderId: selectedFolderId }
      }
      showCrossOwnerNotice={false}
      canSubmit={canSubmit}
      onSelect={(_key, chosen) => setSelectedFolderId(chosen)}
      onCancel={onClose}
      onSubmit={() => void submit()}
    />
  );
};
