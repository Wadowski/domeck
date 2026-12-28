// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ScenarioWorld } from "./fixtures.js";
import { eventsState } from "./factories/calendar-events.js";

export const rememberEvent = (world: ScenarioWorld, title: string, id: string): void => {
  eventsState(world).events.push({ id, title, creator: "Tom" });
};

export const lastEventId = (world: ScenarioWorld): string => {
  const event = eventsState(world).events.at(-1);
  if (event === undefined) {
    throw new Error("No event was created in this scenario.");
  }
  return event.id;
};

export const eventIdNamed = (world: ScenarioWorld, title: string): string => {
  const event = eventsState(world)
    .events.filter((record) => record.title === title)
    .at(-1);
  if (event === undefined) {
    throw new Error(`The event "${title}" was not created in this scenario.`);
  }
  return event.id;
};
