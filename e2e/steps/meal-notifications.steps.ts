// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { changeEvent } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import {
  listOwnNotifications,
  waitForOwnNotifications,
} from "../support/factories/notifications.js";
import type { NotificationItem } from "../support/factories/notifications.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { personOf } from "../support/food-meal-helpers.js";
import { knownPlanItem } from "../support/food-meal-plan-helpers.js";
import {
  DELIVERY_TIMEOUT_MS,
  eventsIn,
  MEAL_PLAN_CALENDAR,
} from "../support/meal-plan-calendar.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import type { FoodKey } from "../support/types.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Meal notifications";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
const SECONDS_UNTIL_DUE_MS = 5_000;
const EVENT_DURATION_MS = 30 * 60 * 1000;
const REMINDER_TIMEOUT_MS = 45_000;
const REMINDER_SCENARIO_TIMEOUT_MS = 90_000;
const MEAL_NOTICE_TYPES = ["meal-reminder", "meal-prep-reminder"];

const noticeTypeOf = (prepWord: string | undefined): string =>
  prepWord === undefined ? "meal-reminder" : "meal-prep-reminder";

const signInToWeb = async (page: Page, world: ScenarioWorld): Promise<void> => {
  const person = personOf(world, "food");
  await createFamilyAs(world.api, person.session, "Meal family");
  await signInThroughUi(page, {
    email: person.email,
    password: person.password,
    displayName: "Food",
  });
};

const surfaceOf = (page: Page, surface: string): Locator =>
  page.getByTestId(`notifications-${surface}`);

const openSurface = async (page: Page, surface: string): Promise<void> => {
  await page.setViewportSize(surface === "modal" ? PHONE_VIEWPORT : DESKTOP_VIEWPORT);
  if (surface === "page") {
    await page.goto(`${webBaseUrl()}/notifications`);
  } else if (!(await surfaceOf(page, surface).isVisible())) {
    await page.getByTestId("header-bell").click();
  }
  await expect(surfaceOf(page, surface)).toBeVisible();
};

const mealNoticesOf = async (world: ScenarioWorld, key: FoodKey): Promise<NotificationItem[]> => {
  const { body } = await listOwnNotifications(world.api, personOf(world, key).session);
  return body.notifications.filter((notice) => MEAL_NOTICE_TYPES.includes(notice.type));
};

const waitForMealNotice = async (
  world: ScenarioWorld,
  testInfo: TestInfo,
  type: string,
  title: string,
): Promise<void> => {
  testInfo.setTimeout(REMINDER_SCENARIO_TIMEOUT_MS);
  await waitForOwnNotifications(
    world.api,
    personOf(world, "food").session,
    (list) =>
      list.notifications.some((notice) => notice.type === type && notice.data?.title === title),
    REMINDER_TIMEOUT_MS,
  );
};

const makeMealEventDue = async (
  world: ScenarioWorld,
  testInfo: TestInfo,
  title: string,
): Promise<void> => {
  const eventId = await eventually(
    async () => {
      const event = (await eventsIn(world, MEAL_PLAN_CALENDAR)).find(
        (candidate) => candidate.title === title,
      );
      expect(event, `the event "${title}" is not there yet`).toBeDefined();
      return event?.id ?? "";
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
  const startsAt = Date.now() + SECONDS_UNTIL_DUE_MS;
  const response = await changeEvent(world.api, personOf(world, "food").session, eventId, {
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(startsAt + EVENT_DURATION_MS).toISOString(),
  });
  expect(response.status()).toBe(200);
  await waitForMealNotice(world, testInfo, "meal-reminder", title);
};

When(
  /^the person selects the Meals filter in the notifications (popover|page|modal)$/,
  async ({ page, world }, surface: string) => {
    await signInToWeb(page, world);
    await openSurface(page, surface);
    await surfaceOf(page, surface).getByTestId("notifications-filter-meals").click();
  },
);

Then(
  /^the notifications (popover|page|modal) says there are no meal notifications$/,
  async ({ page }, surface: string) => {
    await expect(surfaceOf(page, surface).getByTestId("notifications-empty-state")).toBeVisible();
    await expect(surfaceOf(page, surface).getByTestId("notification-card")).toHaveCount(0);
    await captureScreen(page, `meals empty ${surface}`, FEATURE, () => openSurface(page, surface), {
      phone: surface === "page",
    });
  },
);

When("the meal event {string} becomes due", async ({ world, $testInfo }, title: string) => {
  await makeMealEventDue(world, $testInfo, title);
});

Given("the meal event {string} has become due", async ({ world, $testInfo }, title: string) => {
  await makeMealEventDue(world, $testInfo, title);
});

Then(
  /^the person gets a meal (prep )?notification naming "([^"]*)"$/,
  async ({ world, $testInfo }, prepWord: string | undefined, title: string) => {
    await waitForMealNotice(world, $testInfo, noticeTypeOf(prepWord), title);
  },
);

Then(
  /^the meal (prep )?notification is listed under Meals and not under Calendar$/,
  async ({ world }, prepWord: string | undefined) => {
    const { session } = personOf(world, "food");
    const meals = await listOwnNotifications(world.api, session, { category: "meals" });
    const calendar = await listOwnNotifications(world.api, session, { category: "calendar" });
    expect(meals.body.notifications.map((notice) => notice.type)).toEqual([noticeTypeOf(prepWord)]);
    expect(calendar.body.notifications).toEqual([]);
  },
);

Then("the other person gets no meal notification", async ({ world }) => {
  expect(await mealNoticesOf(world, "foodOther")).toEqual([]);
});

Then("the person has no meal notifications", async ({ world }) => {
  await eventually(async () => expect(await mealNoticesOf(world, "food")).toEqual([]), {
    timeout: DELIVERY_TIMEOUT_MS,
  });
});

When("the person opens the meal notification {string}", async ({ page, world }, title: string) => {
  await signInToWeb(page, world);
  await openSurface(page, "page");
  const card = surfaceOf(page, "page").getByTestId("notification-card").filter({ hasText: title });
  await expect(card).toBeVisible();
  await captureScreen(page, "meal notification", FEATURE, () => openSurface(page, "page"));
  await card.getByRole("button", { name: "Open planner" }).click();
});

Then("the meal planner shows the day of the meal", async ({ page, world }) => {
  const { date } = knownPlanItem(world);
  await expect(page).toHaveURL(`${webBaseUrl()}/meals/planner?date=${date}`);
  await expect(page.getByTestId(`meal-planner-dinner-${date}`)).toContainText("Stew");
});
