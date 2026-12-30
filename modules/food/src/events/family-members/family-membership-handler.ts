// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFamilyMembershipHandler } from "@domeck/family-projection";
import type { FamilyMembershipHandler } from "@domeck/family-projection";
import { findFoodMembership } from "./find-food-membership.js";
import { writeFoodMembership } from "./write-food-membership.js";

export const familyMembershipHandler: FamilyMembershipHandler = createFamilyMembershipHandler({
  findStored: findFoodMembership,
  write: writeFoodMembership,
});
