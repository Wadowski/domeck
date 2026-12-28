// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { MealDetailGroup } from "../../../../meals/types.js";

export type MealGroupSectionProps = {
  readonly headingId: string;
  readonly group: MealDetailGroup;
  readonly children: ReactNode;
};
