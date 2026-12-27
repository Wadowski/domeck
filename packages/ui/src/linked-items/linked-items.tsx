// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CrossFade } from "../cross-fade/cross-fade.js";
import { Text } from "../text/text.js";
import { LinkedItemList } from "./components/linked-item-list/linked-item-list.js";
import { LinkedItemsFailed } from "./components/linked-items-failed/linked-items-failed.js";
import { LinkedItemsSkeleton } from "./components/linked-items-skeleton/linked-items-skeleton.js";
import {
  linkedItemsAddStyle,
  linkedItemsBodyStyle,
  linkedItemsCountStyle,
  linkedItemsEmptyStyle,
  linkedItemsHeadingStyle,
  linkedItemsHeadingTextStyle,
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
  const { addRef, markRemoved } = useRefocusAfterRemoval(items);
  const hasItems = status === "ready" && items.length > 0;

  return (
    <div style={linkedItemsStyle}>
      {heading === undefined ? null : (
        <div style={linkedItemsHeadingStyle}>
          <Text
            variant="label"
            id={heading.id}
            tabIndex={heading.focusable === true ? -1 : undefined}
            textId={heading.textId}
            style={linkedItemsHeadingTextStyle}
          />
          {hasItems ? (
            <Text
              variant="label"
              value={String(items.length)}
              style={linkedItemsCountStyle}
              data-testid={`${testIdPrefix}-count`}
            />
          ) : null}
        </div>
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
