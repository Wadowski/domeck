// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { initialPlannerDate } from "../../food/initial-planner-date.js";

export const usePlannerAnchor = () => {
  const [searchParams] = useSearchParams();
  const requestedDate = searchParams.get("date");
  const { key: navigationKey } = useLocation();
  const [followedKey, setFollowedKey] = useState(navigationKey);
  const [anchor, setAnchor] = useState(() => initialPlannerDate(requestedDate));
  if (followedKey !== navigationKey) {
    setFollowedKey(navigationKey);
    if (requestedDate !== null) {
      setAnchor(initialPlannerDate(requestedDate));
    }
  }
  return [anchor, setAnchor] as const;
};
