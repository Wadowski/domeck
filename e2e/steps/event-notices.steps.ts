// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import { createCalendar } from "../support/factories/calendar.js";
import { changeEvent, deleteEvent } from "../support/factories/calendar-events.js";
import { removeGuest } from "../support/factories/calendar-guests.js";
import {
  createEventInvitation,
  createEventReminderNotice,
} from "../support/factories/notifications.js";
import { eventIdNamed, lastEventId, rememberEvent } from "../support/event-notice-events.js";
import { notificationTitleAt, titleIsAtStart } from "../support/notice-titles.js";
import { popoverOf, showPopover } from "../support/notification-popover.js";
import { captureScreen } from "../support/screenshots.js";
import { dayFromToday } from "../support/day-from-today.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Calendar notices name the event and say when it is";
const MODAL_TEST_ID = "notifications-modal";
const NOTIFICATIONS_PAGE_TEST_ID = "notifications-page";
const ONE_HOUR_MS = 60 * 60 * 1000;
const REMINDER_SCENARIO_TIMEOUT_MS = 90_000;
const UNAVAILABLE_TEXT = "This event is no longer available.";
const VIEW_EVENT_TEXT = "View Event";
const SHORT_DAY_MONTH = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const personOf = (world: ScenarioWorld, name: "anna" | "tom") => {
  const person = world.people?.[name];
  if (person === undefined) {
    throw new Error(`${name} is not signed in in this scenario.`);
  }
  return person;
};

const modalOf = (page: Page): Locator => page.getByTestId(MODAL_TEST_ID);

const clockAtDaysAhead = (daysAhead: number, clock: string): Date =>
  new Date(`${dayFromToday(daysAhead)}T${clock}:00`);

const eventWindowAt = (daysAhead: number, clock: string): { startsAt: string; endsAt: string } => {
  const startsAt = clockAtDaysAhead(daysAhead, clock);
  return {
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + ONE_HOUR_MS).toISOString(),
  };
};

const dayAndMonthOf = (dateKey: string): string => {
  const parts = SHORT_DAY_MONTH.formatToParts(new Date(`${dateKey}T12:00:00Z`));
  const partValue = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${partValue("day")} ${partValue("month")}`;
};

const dateLabelOf = (dateKey: string): string => {
  const year = dateKey.slice(0, 4);
  const currentYear = String(new Date().getUTCFullYear());
  return year === currentYear ? dayAndMonthOf(dateKey) : `${dayAndMonthOf(dateKey)} ${year}`;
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

const inviteOnDay = async (
  world: ScenarioWorld,
  title: string,
  daysAhead: number,
  clock: string,
): Promise<void> => {
  const anna = personOf(world, "anna");
  const tom = personOf(world, "tom");
  const eventId = await createEventInvitation(world.api, tom, anna, {
    calendarId: await calendarOf(world, "tom"),
    title,
    ...eventWindowAt(daysAhead, clock),
  });
  rememberEvent(world, title, eventId);
};

const expectTitleIn = async (surface: Locator, title: string): Promise<void> => {
  await expect(notificationTitleAt(surface, title)).toHaveCount(1);
};

Given(
  /^Tom has invited her to "([^"]+)" tomorrow at (\d{2}:\d{2})$/,
  async ({ world }, title: string, clock: string) => {
    await inviteOnDay(world, title, 1, clock);
  },
);

Given(
  /^Tom has invited her to "([^"]+)" five days from now at (\d{2}:\d{2})$/,
  async ({ world }, title: string, clock: string) => {
    await inviteOnDay(world, title, 5, clock);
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
      startDate: dayFromToday(1),
    });
    rememberEvent(world, title, eventId);
  },
);

Given(
  /^Tom has invited her to the all-day event "([^"]+)" starting tomorrow and lasting three days$/,
  async ({ world }, title: string) => {
    const anna = personOf(world, "anna");
    const tom = personOf(world, "tom");
    const eventId = await createEventInvitation(world.api, tom, anna, {
      calendarId: await calendarOf(world, "tom"),
      title,
      startDate: dayFromToday(1),
      endDate: dayFromToday(3),
    });
    rememberEvent(world, title, eventId);
  },
);

Given(
  /^she has a reminder for "([^"]+)" starting now$/,
  async ({ world, $testInfo }, title: string) => {
    $testInfo.setTimeout(REMINDER_SCENARIO_TIMEOUT_MS);
    const anna = personOf(world, "anna");
    await createEventReminderNotice(world.api, anna, {
      calendarId: await calendarOf(world, "anna"),
      title,
    });
  },
);

When(
  /^Tom renames it to "([^"]+)" and moves it to (\d{2}:\d{2})$/,
  async ({ world }, title: string, clock: string) => {
    const tom = personOf(world, "tom");
    const eventId = lastEventId(world);
    const changed = await changeEvent(world.api, tom.session, eventId, {
      title,
      ...eventWindowAt(1, clock),
    });
    expect(changed.ok(), `Tom could not change the event to "${title}"`).toBe(true);
    rememberEvent(world, title, eventId);
  },
);

When(/^Tom deletes the invited event "([^"]+)"$/, async ({ world }, title: string) => {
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
  /^the notifications popover shows a notice "([^"]+)" at (\d{2}:\d{2})$/,
  async ({ page }, text: string, clock: string) => {
    await expectTitleIn(popoverOf(page), `${text} at ${clock}`);
  },
);

Then(
  /^the notifications modal shows a notice "([^"]+)" at (\d{2}:\d{2})$/,
  async ({ page }, text: string, clock: string) => {
    await expectTitleIn(modalOf(page), `${text} at ${clock}`);
  },
);

Then(
  /^the notifications popover shows a notice "([^"]+)" dated five days from now at (\d{2}:\d{2})$/,
  async ({ page }, name: string, clock: string) => {
    await expectTitleIn(popoverOf(page), `${name}, ${dateLabelOf(dayFromToday(5))} at ${clock}`);
  },
);

Then(
  /^the notifications page shows a notice "([^"]+)" at (\d{2}:\d{2})$/,
  async ({ page }, text: string, clock: string) => {
    await expectTitleIn(page.getByTestId(NOTIFICATIONS_PAGE_TEST_ID), `${text} at ${clock}`);
  },
);

Then(/^the notifications popover shows a notice "([^"]+)"$/, async ({ page }, text: string) => {
  await expect(popoverOf(page).getByText(text, { exact: true })).toHaveCount(1);
});

Then(
  /^the notifications popover shows a notice "([^"]+)" at the time it started$/,
  async ({ page }, text: string) => {
    await expect.poll(() => titleIsAtStart(popoverOf(page), text)).toBe(true);
  },
);

Then(
  /^the notifications modal shows a notice "([^"]+)" at the time it started$/,
  async ({ page }, text: string) => {
    await expect.poll(() => titleIsAtStart(modalOf(page), text)).toBe(true);
  },
);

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
