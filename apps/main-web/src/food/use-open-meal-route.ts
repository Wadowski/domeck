// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

export const useOpenMealRoute = (): ((mealId: string) => void) => {
  const navigate = useNavigate();
  return useCallback((mealId: string) => navigate(`/meals/${mealId}`), [navigate]);
};
