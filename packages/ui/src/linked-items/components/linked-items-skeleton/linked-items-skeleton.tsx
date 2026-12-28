// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LINKED_ITEM_ICON_SIZE, LINKED_ITEM_SKELETON_WIDTHS } from "../../../constants.js";
import { SkeletonGroup } from "../../../skeleton-group/skeleton-group.js";
import { Skeleton } from "../../../skeleton/skeleton.js";
import { linkedItemsSkeletonRowStyle } from "./styles.js";
import type { LinkedItemsSkeletonProps } from "./types.js";

export const LinkedItemsSkeleton = ({ rows, testId }: LinkedItemsSkeletonProps) => (
  <SkeletonGroup testId={testId}>
    {Array.from({ length: rows }, (_, row) => (
      <div key={row} className="og-linked-item-line" style={linkedItemsSkeletonRowStyle}>
        <Skeleton variant="block" width={LINKED_ITEM_ICON_SIZE} height={LINKED_ITEM_ICON_SIZE} />
        <Skeleton
          variant="line"
          width={LINKED_ITEM_SKELETON_WIDTHS[row % LINKED_ITEM_SKELETON_WIDTHS.length]}
          height="0.625rem"
        />
      </div>
    ))}
  </SkeletonGroup>
);
