// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { SearchNavigation, SearchResultItem } from "../types.js";
import { openMealResult } from "./open-meal-result.js";

const mealItem: SearchResultItem = {
  sourceId: "meals",
  key: "meals:meal-1",
  title: "Lentil soup",
  subtitle: null,
  iconKind: "meal",
  target: { kind: "meal", mealId: "meal-1" },
};

const navigationSpy = () => {
  const navigateTo = vi.fn<(path: string) => void>();
  const navigation: SearchNavigation = { openEvent: vi.fn(), navigateTo };
  return { navigation, navigateTo };
};

describe("openMealResult", () => {
  it("navigates to the meal page", () => {
    const { navigation, navigateTo } = navigationSpy();

    openMealResult(mealItem, navigation);

    expect(navigateTo).toHaveBeenCalledWith("/meals/meal-1");
  });

  it("ignores a result that is not a meal", () => {
    const { navigation, navigateTo } = navigationSpy();

    openMealResult({ ...mealItem, target: { kind: "event", eventId: "event-1" } }, navigation);

    expect(navigateTo).not.toHaveBeenCalled();
  });
});
