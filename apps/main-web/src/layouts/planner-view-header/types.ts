// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { PlannerView } from "../planner-view-toggle/types.js";

export type PlannerViewHeaderProps = {
  readonly wide: boolean;
  readonly date: string;
  readonly view: PlannerView;
  readonly actions?: ReactNode;
};
