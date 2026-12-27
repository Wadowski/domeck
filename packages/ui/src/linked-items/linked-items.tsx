// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CrossFade } from "../cross-fade/cross-fade.js";
import { Text } from "../text/text.js";
import { LinkedItemList } from "./components/linked-item-list/linked-item-list.js";
import { LinkedItemsHeading } from "./components/linked-items-heading/linked-items-heading.js";
import { LinkedItemsFailed } from "./components/linked-items-failed/linked-items-failed.js";
import { LinkedItemsSkeleton } from "./components/linked-items-skeleton/linked-items-skeleton.js";
import {
  linkedItemsAddStyle,
  linkedItemsBodyStyle,
  linkedItemsEmptyStyle,
  linkedItemsStyle,
} from "./styles.js";
import type { LinkedItemsProps } from "./types.js";
import { useRefocusAfterRemoval } from "./use-refocus-after-removal.js";

export const LinkedItems = ({
  status,
  items,
  mode,
  testIdPrefix,
  heading,
  emptyTextId,
  failedTextId,
  retryTextId,
  onRetry,
  addAction,
}: LinkedItemsProps) => {
  const { addRef, markRemoved, forgetRemoval } = useRefocusAfterRemoval(items);
  const hasItems = status === "ready" && items.length > 0;

  return (
    <div style={linkedItemsStyle} onFocus={forgetRemoval}>
      {heading === undefined ? null : (
        <LinkedItemsHeading
          heading={heading}
          count={hasItems ? items.length : null}
          testIdPrefix={testIdPrefix}
        />
      )}
      <CrossFade
        isLoading={status === "loading"}
        skeleton={<LinkedItemsSkeleton rows={2} testId={`${testIdPrefix}-skeleton`} />}
      >
        <div style={linkedItemsBodyStyle}>
          {status === "failed" ? (
            <LinkedItemsFailed
              testIdPrefix={testIdPrefix}
              failedTextId={failedTextId}
              retryTextId={retryTextId}
              onRetry={onRetry}
            />
          ) : null}
          {status === "ready" && items.length === 0 ? (
            <Text
              variant="status"
              textId={emptyTextId}
              style={linkedItemsEmptyStyle}
              data-testid={`${testIdPrefix}-empty`}
            />
          ) : null}
          {hasItems ? (
            <LinkedItemList
              items={items}
              mode={mode}
              labelledBy={heading?.id}
              onRemoveRequest={markRemoved}
            />
          ) : null}
          {status === "ready" && addAction !== undefined && addAction !== null ? (
            <div ref={addRef} style={linkedItemsAddStyle}>
              {addAction}
            </div>
          ) : null}
        </div>
      </CrossFade>
    </div>
  );
};
