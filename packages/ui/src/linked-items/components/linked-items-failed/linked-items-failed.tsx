// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { linkedItemsFailedStyle, linkedItemsRetryStyle } from "./styles.js";
import type { LinkedItemsFailedProps } from "./types.js";

export const LinkedItemsFailed = ({
  testIdPrefix,
  failedTextId,
  retryTextId,
  onRetry,
}: LinkedItemsFailedProps) => (
  <div role="alert" style={linkedItemsFailedStyle} data-testid={`${testIdPrefix}-failed`}>
    <Text variant="error" textId={failedTextId} />
    <Button
      type="button"
      variant="ghost"
      size="small"
      onClick={onRetry}
      data-testid={`${testIdPrefix}-retry`}
    >
      <Text variant="label" textId={retryTextId} style={linkedItemsRetryStyle} />
    </Button>
  </div>
);
