// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlannerAddState } from "../../food/types.js";
import type { PlannerDialog } from "./types.js";

export const toReturnedDialog = (added: PlannerAddState): PlannerDialog => ({
  kind: "add",
  date: added.pick.date,
  foodType: added.pick.foodType,
  target: added.pick.target,
  meal: added.meal,
});
