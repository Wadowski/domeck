// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { eventually } from "./eventually.js";
import { createCalendar } from "./factories/calendar.js";
import { bearer, memberSessionOf } from "./family-sessions.js";
import type { ScenarioWorld } from "./fixtures.js";
import { worldFamilyNamed } from "./world-family-named.js";

export const waitForFamilyCalendarAccess = async (
  world: ScenarioWorld,
  familyName: string,
): Promise<void> => {
  const family = worldFamilyNamed(world, familyName);
  const session = memberSessionOf(world);
  await eventually(
    async () => {
      const probe = await createCalendar(world.api, session, {
        name: "Probe",
        color: "blue",
        familyId: family.id,
      });
      const removed = await world.api.delete(`/api/calendars/${probe.id}`, {
        headers: bearer(session),
        failOnStatusCode: false,
      });
      expect(removed.status(), "could not remove the probe calendar").toBe(204);
    },
    { timeout: 15_000, interval: 250 },
  );
};
