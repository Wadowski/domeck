// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@domeck/db";
import { applyMembershipChange, type MembershipChange } from "@domeck/family-projection";
import { calendarMembershipStore } from "./calendar-membership-store.js";

export const applyFamilyMembership = (
  tx: ModuleTransaction,
  change: MembershipChange,
): Promise<void> => applyMembershipChange(tx, change, calendarMembershipStore);
