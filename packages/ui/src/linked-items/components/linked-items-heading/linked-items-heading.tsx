// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import {
  linkedItemsCountStyle,
  linkedItemsHeadingStyle,
  linkedItemsHeadingTextStyle,
} from "./styles.js";
import type { LinkedItemsHeadingProps } from "./types.js";

export const LinkedItemsHeading = ({ heading, count, testIdPrefix }: LinkedItemsHeadingProps) => (
  <div style={linkedItemsHeadingStyle}>
    <Text
      variant="label"
      id={heading.id}
      tabIndex={heading.focusable === true ? -1 : undefined}
      textId={heading.textId}
      style={linkedItemsHeadingTextStyle}
    />
    {count === null ? null : (
      <Text
        variant="label"
        value={String(count)}
        style={linkedItemsCountStyle}
        data-testid={`${testIdPrefix}-count`}
      />
    )}
  </div>
);
