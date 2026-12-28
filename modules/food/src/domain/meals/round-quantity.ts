// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MAX_INGREDIENT_QUANTITY } from "@offgrid/contracts";
import { MIN_QUANTITY } from "../../constants.js";

export const roundQuantity = (quantity: number): number =>
  Math.min(MAX_INGREDIENT_QUANTITY, Math.max(MIN_QUANTITY, Math.round(quantity * 1000) / 1000));
