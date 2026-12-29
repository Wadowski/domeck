// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkKindAdapter } from "../../../types.js";
import { resolveMealEnds } from "./resolve-meal-ends.js";

export const mealLinkKind: LinkKindAdapter = {
  type: "meal",
  endGovernsLinks: false,
  resolveEnds: (tx, _acting, entityIds) => resolveMealEnds(tx, entityIds),
};
