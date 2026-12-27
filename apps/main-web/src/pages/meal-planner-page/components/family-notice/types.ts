// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanMember, RefusableAsyncStatus } from "../../../../food/types.js";

export type FamilyNoticeProps = {
  readonly status: RefusableAsyncStatus;
  readonly access: MealPlanMember["access"] | undefined;
  readonly onRetry: () => void;
};
