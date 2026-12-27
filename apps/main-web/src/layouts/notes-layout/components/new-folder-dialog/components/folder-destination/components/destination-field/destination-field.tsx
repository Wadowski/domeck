// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text } from "@offgrid/ui";
import { PERSONAL_OWNER } from "../../../../../../../../notes/constants.js";
import { destinationFieldStyle } from "./styles.js";
import type { DestinationFieldProps } from "./types.js";

export const DestinationField = ({
  families,
  chosenOwner,
  parentName,
  disabled,
  onOwnerChange,
}: DestinationFieldProps) => (
  <div style={destinationFieldStyle}>
    <Text variant="label" textId="notes.folder.destination" />
    <Select
      data-testid="new-folder-destination"
      labelTextId="notes.folder.destination"
      variant="field"
      disabled={disabled}
      value={chosenOwner}
      options={[
        { value: PERSONAL_OWNER, labelTextId: "notes.rail.personal" },
        ...families.map((family) => ({ value: family.id, label: family.name })),
      ]}
      onChange={(event) => onOwnerChange(event.target.value)}
    />
    {parentName === null ? (
      <Text variant="caption" textId="notes.folder.inRoot" />
    ) : (
      <Text variant="caption" textId="notes.folder.inFolder" values={{ name: parentName }} />
    )}
  </div>
);
