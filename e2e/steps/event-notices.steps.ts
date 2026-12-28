// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import { createCalendar } from "../support/factories/calendar.js";
import { changeEvent, deleteEvent, eventsState } from "../support/factories/calendar-events.js";
import { removeGuest } from "../support/factories/calendar-guests.js";
import {
  createEventInvitation,
  createEventReminderNotice,
} from "../support/factories/notifications.js";
import { captureScreen } from "../support/screenshots.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Calendar notices name the event and say when it is";
const POPOVER_TEST_ID = "notifications-popover";
const ONE_HOUR_MS = 60 * 60 * 1000;
const UNAVAILABLE_TEXT = "This event is no longer available.";
const VIEW_EVENT_TEXT = "View Event";

const personOf = (world: ScenarioWorld, name: "anna" | "tom") => {
  const person = world.people?.[name];
  if (person === undefined) {
    throw new Error(`${name} is not signed in in this scenario.`);
  }
  return person;
};

const popoverOf = (page: Page): Locator => page.getByTestId(POPOVER_TEST_ID);

const showPopover = async (page: Page): Promise<void> => {
  if (!(await popoverOf(page).isVisible())) {
    await page.getByTestId("header-bell").click();
  }
  await expect(popoverOf(page)).toBeVisible();
};

const tomorrowUtcDate = (): string => {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
};

const tomorrowAt = (clock: string): { startsAt: string; endsAt: string } => {
  const [hours, minutes] = clock.split(":").map(Number);
  const startsAt = new Date(`${tomorrowUtcDate()}T00:00:00Z`);
  startsAt.setUTCHours(hours ?? 0, minutes ?? 0, 0, 0);
  return {
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + ONE_HOUR_MS).toISOString(),
  };
};

const calendarOf = async (world: ScenarioWorld, name: "anna" | "tom"): Promise<string> => {
  world.calendarIds ??= {};
  const existing = world.calendarIds[name];
  if (existing !== undefined) {
    return existing;
  }
  const calendar = await createCalendar(world.api, personOf(world, name).session, {
    name: `${name} calendar`,
    color: "blue",
  });
  world.calendarIds[name] = calendar.id;
  return calendar.id;
};

const rememberEvent = (world: ScenarioWorld, title: string, id: string): void => {
  eventsState(world).events.push({ id, title, creator: "Tom" });
};

const eventIdNamed = (world: ScenarioWorld, title: string): string => {
  const event = eventsState(world)
    .events.filter((record) => record.title === title)
    .at(-1);
  if (event === undefined) {
    throw new Error(`The event "${title}" was not created in this scenario.`);
  }
  return event.id;
};

const lastEventId = (world: ScenarioWorld): string => {
  const event = eventsState(world).events.at(-1);
  if (event === undefined) {
    throw new Error("No event was created in this scenario.");
  }
  return event.id;
};

const inviteTomorrow = async (
  world: ScenarioWorld,
  title: string,
  clock: string,
): Promise<void> => {
  const anna = personOf(world, "anna");
  const tom = personOf(world, "tom");
  const { startsAt, endsAt } = tomorrowAt(clock);
  const eventId = await createEventInvitation(world.api, tom, anna, {
    calendarId: await calendarOf(world, "tom"),
    title,
    startsAt,
    endsAt,
  });
  rememberEvent(world, title, eventId);
};

Given(/^she has a reminder for "([^"]+)" starting now$/, async ({ world }, title: string) => {
  const anna = personOf(world, "anna");
  await createEventReminderNotice(world.api, anna, {
    calendarId: await calendarOf(world, "anna"),
    title,
  });
});

Given(
  /^Tom has invited her to "([^"]+)" tomorrow at (\d{2}:\d{2})$/,
  async ({ world }, title: string, clock: string) => {
    await inviteTomorrow(world, title, clock);
  },
);

Given(
  /^Tom has invited her to the all-day event "([^"]+)" tomorrow$/,
  async ({ world }, title: string) => {
    const anna = personOf(world, "anna");
    const tom = personOf(world, "tom");
    const eventId = await createEventInvitation(world.api, tom, anna, {
      calendarId: await calendarOf(world, "tom"),
      title,
      startDate: tomorrowUtcDate(),
    });
    rememberEvent(world, title, eventId);
  },
);

When(
  /^Tom renames it to "([^"]+)" and moves it to (\d{2}:\d{2})$/,
  async ({ world }, title: string, clock: string) => {
    const tom = personOf(world, "tom");
    const eventId = lastEventId(world);
    const { startsAt, endsAt } = tomorrowAt(clock);
    const changed = await changeEvent(world.api, tom.session, eventId, {
      title,
      startsAt,
      endsAt,
    });
    expect(changed.ok(), `Tom could not change the event to "${title}"`).toBe(true);
    rememberEvent(world, title, eventId);
  },
);

When(/^Tom deletes the event "([^"]+)"$/, async ({ world }, title: string) => {
  const tom = personOf(world, "tom");
  const response = await deleteEvent(world.api, tom.session, eventIdNamed(world, title));
  expect(response.ok(), `Tom could not delete "${title}"`).toBe(true);
});

When(/^Tom removes Anna as a guest of "([^"]+)"$/, async ({ world }, title: string) => {
  const anna = personOf(world, "anna");
  const tom = personOf(world, "tom");
  const response = await removeGuest(
    world.api,
    tom.session,
    eventIdNamed(world, title),
    anna.userId,
  );
  expect(response.ok(), `Tom could not remove Anna from "${title}"`).toBe(true);
});

Then(
  /^the notifications popover shows a notice "([^"]+)" with its time$/,
  async ({ page }, text: string) => {
    await expect(popoverOf(page).getByText(new RegExp(`^${text} at \\d{2}:\\d{2}$`))).toHaveCount(
      1,
    );
  },
);

Then(/^the notifications popover shows a notice "([^"]+)"$/, async ({ page }, text: string) => {
  await expect(popoverOf(page).getByText(text, { exact: true })).toHaveCount(1);
});

Then("the notifications popover is captured with its named notices", async ({ page }) => {
  await captureScreen(page, "notifications popover with events", FEATURE, () => showPopover(page), {
    phone: false,
  });
});

Then("the notifications popover says the event is no longer available", async ({ page }) => {
  await expect(popoverOf(page).getByText(UNAVAILABLE_TEXT, { exact: true })).toHaveCount(1);
});

Then(/^the notifications popover does not mention "([^"]+)"$/, async ({ page }, text: string) => {
  await expect(popoverOf(page).getByText(text)).toHaveCount(0);
});

Then("the notifications popover offers no View Event action", async ({ page }) => {
  await expect(popoverOf(page).getByText(VIEW_EVENT_TEXT, { exact: true })).toHaveCount(0);
});
