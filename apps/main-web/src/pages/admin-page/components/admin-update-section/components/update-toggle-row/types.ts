// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type UpdateToggleRowProps = {
  readonly testId: string;
  readonly icon: string;
  readonly labelTextId: ParseKeys;
  readonly helpTextId: ParseKeys;
  readonly value: boolean;
  readonly disabled: boolean;
  readonly onSave: (next: boolean) => Promise<boolean>;
};
