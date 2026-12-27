// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sortLinkedItems } from "../../sort-linked-items.js";
import { LinkedItemRow } from "../linked-item-row/linked-item-row.js";
import { linkedItemListItemStyle, linkedItemListStyle } from "./styles.js";
import type { LinkedItemListProps } from "./types.js";

export const LinkedItemList = ({
  items,
  mode,
  labelledBy,
  onRemoveRequest,
}: LinkedItemListProps) => (
  <ul style={linkedItemListStyle} aria-labelledby={labelledBy} data-testid="entity-link-list">
    {sortLinkedItems(items).map((item) => (
      <li key={item.id} style={linkedItemListItemStyle}>
        <LinkedItemRow item={item} mode={mode} onRemoveRequest={onRemoveRequest} />
      </li>
    ))}
  </ul>
);
