// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlanScopeFilterProps } from "../plan-scope-filter/types.js";

export type PlannerToolbarProps = {
  readonly wide: boolean;
  readonly from: string;
  readonly to: string;
  readonly scopeFilter: PlanScopeFilterProps | undefined;
  readonly onStep: (days: number) => void;
};
