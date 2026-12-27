// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  AssigneeSelection,
  MealPlanMember,
  RefusableAsyncStatus,
} from "../../../../food/types.js";

export type AssigneePickerProps = {
  readonly members: readonly MealPlanMember[];
  readonly status: RefusableAsyncStatus;
  readonly userId: string;
  readonly selection: AssigneeSelection;
  readonly onChange: (userId: string, servings: string | undefined) => void;
  readonly onRetry: () => void;
};
