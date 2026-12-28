// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDebouncedValue } from "../files/use-debounced-value.js";
import { MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS, MEAL_PART_SEARCH_LIMIT } from "./constants.js";
import { searchFoodMeals } from "./food-api.js";
import { toMealPartCandidates } from "./to-meal-part-candidates.js";
import type { AsyncStatus } from "../async-resource/types.js";
import type { FoodMealSearchResult, MealPartSearchInput, MealPartSearchState } from "./types.js";

export const useMealPartSearch = (input: MealPartSearchInput): MealPartSearchState => {
  const search = useDebouncedValue(input.query, MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS).trim();
  const debouncing = input.query.trim() !== search;
  const [meals, setMeals] = useState<readonly FoodMealSearchResult[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("ready");
  const latestSearch = useRef(new AbortController());

  const reload = useCallback(async () => {
    latestSearch.current.abort();
    const request = new AbortController();
    latestSearch.current = request;
    if (search === "") {
      setMeals([]);
      setStatus("ready");
      return;
    }
    setStatus("loading");
    try {
      const page = await searchFoodMeals(
        { q: search, limit: MEAL_PART_SEARCH_LIMIT },
        request.signal,
      );
      if (!request.signal.aborted) {
        setMeals(page.meals);
        setStatus("ready");
      }
    } catch {
      if (!request.signal.aborted) {
        setStatus("failed");
      }
    }
  }, [search]);

  useEffect(() => {
    void reload();
    return () => latestSearch.current.abort();
  }, [reload]);

  const candidates = useMemo(
    () => toMealPartCandidates(meals, input.excludedMealIds),
    [meals, input.excludedMealIds],
  );

  return { candidates, status: debouncing ? "loading" : status, reload };
};
