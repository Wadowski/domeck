// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { isForbiddenError } from "./is-forbidden-error.js";
import { listMealPlanAccess } from "./food-api.js";
import type { MealPlanMember, MealPlanMembers, RefusableAsyncStatus } from "./types.js";

export const useMealPlanMembers = (familyId: string | null): MealPlanMembers => {
  const [loadedFamilyId, setLoadedFamilyId] = useState<string | null>(null);
  const [members, setMembers] = useState<readonly MealPlanMember[]>([]);
  const [status, setStatus] = useState<RefusableAsyncStatus>("loading");
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    if (familyId === null) {
      return;
    }
    const request = ++latestRequest.current;
    const isLatest = () => request === latestRequest.current;
    setStatus("loading");
    try {
      const list = await listMealPlanAccess();
      if (isLatest()) {
        setMembers(list.members);
        setLoadedFamilyId(familyId);
        setStatus("ready");
      }
    } catch (error) {
      if (isLatest()) {
        setLoadedFamilyId(familyId);
        setStatus(isForbiddenError(error) ? "refused" : "failed");
      }
    }
  }, [familyId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (familyId === null || loadedFamilyId !== familyId) {
    return { members: [], status: "loading", reload };
  }
  return { members, status, reload };
};
