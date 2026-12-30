// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFamilyMemberRoleHandler } from "@domeck/family-projection";
import type { FamilyMemberRoleHandler } from "@domeck/family-projection";
import { listsFamilyMemberRoleStore } from "./lists-family-member-role-store.js";

export const familyMemberRoleHandler: FamilyMemberRoleHandler = createFamilyMemberRoleHandler(
  listsFamilyMemberRoleStore,
);
