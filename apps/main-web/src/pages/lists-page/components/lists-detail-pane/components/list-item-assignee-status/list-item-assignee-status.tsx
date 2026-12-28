// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, MaterialIcon, Text, VisuallyHidden, cssVar, initialsOf } from "@offgrid/ui";
import {
  assigneeStatusNameStyle,
  assigneeStatusVisibleStyle,
  desktopAssigneeStatusStyle,
  phoneAssigneeStatusStyle,
} from "./styles.js";
import type { ListItemAssigneeStatusProps } from "./types.js";

export const ListItemAssigneeStatus = ({ name, placement }: ListItemAssigneeStatusProps) => (
  <span
    data-testid="list-item-assignee-status"
    style={placement === "phone" ? phoneAssigneeStatusStyle : desktopAssigneeStatusStyle}
  >
    {name === undefined ? (
      <>
        <MaterialIcon name="person" filled size="1.25rem" color={cssVar("color-muted")} />
        <Text variant="caption" textId="lists.items.assignee.assigned" />
      </>
    ) : (
      <>
        <VisuallyHidden>
          <Text variant="caption" textId="lists.items.assignee.assignedTo" values={{ name }} />
        </VisuallyHidden>
        <span aria-hidden="true" style={assigneeStatusVisibleStyle}>
          <Avatar initials={initialsOf(name)} size="1.5rem" />
          <Text variant="caption" value={name} style={assigneeStatusNameStyle} />
        </span>
      </>
    )}
  </span>
);
