// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItemsHeadingContent } from "../../types.js";

export type LinkedItemsHeadingProps = {
  readonly heading: LinkedItemsHeadingContent;
  readonly count: number | null;
  readonly testIdPrefix: string;
};
