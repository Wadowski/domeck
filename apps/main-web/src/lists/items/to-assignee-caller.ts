// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SessionState } from "../../session/types.js";
import type { ListItemAssigneeOption } from "./types.js";

export const toAssigneeCaller = (session: SessionState): ListItemAssigneeOption | null =>
  session.status === "signedIn"
    ? { value: session.user.id, label: session.user.displayName }
    : null;
