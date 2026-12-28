// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SettingExecutor } from "./types.js";
import { uuid } from "./uuid.js";

export const withPlannedMealVersionRefresh = async (
  tx: SettingExecutor,
  mealVersionId: string,
): Promise<void> => {
  await tx.$executeRawUnsafe(
    "SELECT set_config('app.refresh_meal_version_id', $1, true)",
    uuid.parse(mealVersionId),
  );
};
