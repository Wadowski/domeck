// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFamilyAs } from "./factories/files.js";
import type { SignedInPerson } from "./factories/notifications.js";
import type { ScenarioWorld } from "./fixtures.js";

export const ensurePlannerFamily = async (
  world: ScenarioWorld,
  person: SignedInPerson,
): Promise<void> => {
  if (world.families.length > 0) {
    return;
  }
  world.families.push(await createFamilyAs(world.api, person.session, "Planner family"));
};
