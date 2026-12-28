// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { readPlannerAddState } from "../../food/read-planner-add-state.js";
import { toReturnedDialog } from "./to-returned-dialog.js";
import type { PlannerDialog } from "./types.js";

export const useReturnedAddDialog = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<PlannerDialog>(() => {
    const added = readPlannerAddState(location.state);
    return added === undefined ? null : toReturnedDialog(added);
  });

  useEffect(() => {
    if (location.state !== null) {
      navigate(
        { pathname: location.pathname, search: location.search },
        { replace: true, state: null },
      );
    }
  }, [location.pathname, location.search, location.state, navigate]);

  return [dialog, setDialog] as const;
};
