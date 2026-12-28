// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type DisclosureSectionProps = {
  readonly title: string;
  readonly expanded: boolean;
  readonly onToggle: () => void;
  readonly testId: string;
  readonly children: ReactNode;
};
