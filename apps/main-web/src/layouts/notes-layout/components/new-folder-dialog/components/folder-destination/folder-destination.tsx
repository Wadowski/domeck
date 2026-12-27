// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { DestinationField } from "./components/destination-field/destination-field.js";
import type { FolderDestinationProps } from "./types.js";

export const FolderDestination = ({
  destination,
  chosenOwner,
  parentName,
  disabled,
  onOwnerChange,
}: FolderDestinationProps) =>
  destination.kind === "fixed" ? (
    <Text
      variant="caption"
      textId="notes.folder.inFolderOfOwner"
      values={{ name: destination.folderName, owner: destination.ownerName }}
    />
  ) : (
    <DestinationField
      families={destination.families}
      chosenOwner={chosenOwner}
      parentName={parentName}
      disabled={disabled}
      onOwnerChange={onOwnerChange}
    />
  );
