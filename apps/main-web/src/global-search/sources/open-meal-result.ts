// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MEAL_DISCOVERY_PATH } from "../../food/constants.js";
import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openMealResult = (item: SearchResultItem, navigation: SearchNavigation): void => {
  const { target } = item;
  if (target.kind === "meal") {
    navigation.navigateTo(`${MEAL_DISCOVERY_PATH}/${target.mealId}`);
  }
};
