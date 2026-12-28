// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type LinkedItemsFailedProps = {
  readonly testIdPrefix: string;
  readonly failedTextId: ParseKeys;
  readonly retryTextId: ParseKeys;
  readonly onRetry: () => void;
};
