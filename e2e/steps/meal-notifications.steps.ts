// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { ensureOats } from "../support/ensure-oats.js";
import { changeEvent, eventBodyOf, readEvent } from "../support/factories/calendar-events.js";
import { DESKTOP_VIEWPORT, PHONE_VIEWPORT } from "../support/event-links-ui.js";
import { createFamilyAs } from "../support/factories/files.js";
import {
  listOwnNotifications,
  waitForOwnNotifications,
} from "../support/factories/notifications.js";
import type { NotificationItem } from "../support/factories/notifications.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { bearer, knownMeal, MEALS_PATH, personOf } from "../support/food-meal-helpers.js";
import { knownPlanItem, PLANS_PATH } from "../support/food-meal-plan-helpers.js";
import {
  DELIVERY_TIMEOUT_MS,
  eventsIn,
  MEAL_PLAN_CALENDAR,
} from "../support/meal-plan-calendar.js";
import { chooseFilter } from "../support/notification-filters.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import type {
  FoodKey,
  FoodMealVersionBody,
  FoodPlanItemBody,
  FoodPlanListBody,
} from "../support/types.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Meal notifications";
const SECONDS_UNTIL_DUE_MS = 5_000;
const ABOUT_TO_START_MS = 30_000;
const LONGER_THAN_REMINDER_POLL_MS = 35_000;
const MINUTE_MS = 60_000;
const LONG_REMINDER_SCENARIO_TIMEOUT_MS = 240_000;
const EVENT_DURATION_MS = 30 * 60 * 1000;
const REMINDER_TIMEOUT_MS = 45_000;
const REMINDER_SCENARIO_TIMEOUT_MS = 90_000;
const MEAL_NOTICE_TYPES = ["meal-reminder", "meal-prep-reminder"];

const noticeTypeOf = (prepWord: string | null): string =>
  prepWord === null ? "meal-reminder" : "meal-prep-reminder";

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

const showSelectedMealsFilter = async (page: Page, surface: string): Promise<void> => {
  const target = surfaceOf(page, surface);
  if (surface !== "page" && !(await target.isVisible())) {
    await page.getByTestId("header-bell").click();
  }
  await chooseFilter(target, "Meals");
  await expect(target.getByTestId("notifications-empty-state")).toBeVisible();
};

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

const allowScenarioTime = (testInfo: TestInfo, timeout: number): void => {
  testInfo.setTimeout(Math.max(testInfo.timeout, timeout));
};

const waitForMealNotice = async (
  world: ScenarioWorld,
  testInfo: TestInfo,
  type: string,
  title: string,
  timeout = REMINDER_TIMEOUT_MS,
): Promise<void> => {
  allowScenarioTime(testInfo, REMINDER_SCENARIO_TIMEOUT_MS);
  await waitForOwnNotifications(
    world.api,
    personOf(world, "food").session,
    (list) =>
      list.notifications.some((notice) => notice.type === type && notice.data?.title === title),
    timeout,
  );
};

const mealEventNamed = async (world: ScenarioWorld, title: string): Promise<string> =>
  eventually(
    async () => {
      const event = (await eventsIn(world, MEAL_PLAN_CALENDAR)).find(
        (candidate) => candidate.title === title,
      );
      expect(event, `the event "${title}" is not there yet`).toBeDefined();
      return event?.id ?? "";
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );

const startMealEventAt = async (
  world: ScenarioWorld,
  title: string,
  startsAt: number,
): Promise<void> => {
  const eventId = await mealEventNamed(world, title);
  const response = await changeEvent(world.api, personOf(world, "food").session, eventId, {
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(startsAt + EVENT_DURATION_MS).toISOString(),
  });
  expect(response.status()).toBe(200);
};

const makeMealEventDue = async (
  world: ScenarioWorld,
  testInfo: TestInfo,
  title: string,
): Promise<void> => {
  await startMealEventAt(world, title, Date.now() + SECONDS_UNTIL_DUE_MS);
  await waitForMealNotice(world, testInfo, "meal-reminder", title);
};

const knownMealDueAt = (world: ScenarioWorld): number => {
  if (world.mealDueAt === undefined) {
    throw new Error("No meal is about to start in this scenario.");
  }
  return world.mealDueAt;
};

const currentPlanItem = async (world: ScenarioWorld): Promise<FoodPlanItemBody> => {
  const { id, date } = knownPlanItem(world);
  const listed = await world.api.get(`${PLANS_PATH}?from=${date}&to=${date}`, {
    headers: bearer(personOf(world, "food")),
  });
  const { plans } = (await listed.json()) as FoodPlanListBody;
  const item = plans.flatMap((plan) => plan.items).find((candidate) => candidate.id === id);
  expect(item, "the planned meal is not there").toBeDefined();
  return item as FoodPlanItemBody;
};

const changePlannedMeal = async (
  world: ScenarioWorld,
  change: Record<string, unknown>,
): Promise<void> => {
  const { id, date } = knownPlanItem(world);
  const { version } = await currentPlanItem(world);
  const response = await world.api.patch(`${PLANS_PATH}/${date}/items/${id}`, {
    headers: bearer(personOf(world, "food")),
    data: { version, ...change },
  });
  expect(response.status()).toBe(200);
};

const movePlannedMealToDate = async (world: ScenarioWorld, date: string): Promise<void> => {
  const item = knownPlanItem(world);
  if (item.date === date) {
    return;
  }
  const { version } = await currentPlanItem(world);
  const response = await world.api.post(`${PLANS_PATH}/${item.date}/items/${item.id}/move`, {
    headers: bearer(personOf(world, "food")),
    data: { version, date },
  });
  expect(response.status()).toBe(200);
  world.foodPlanItem = { id: item.id, date };
};

const nextPlannableStart = (): number => {
  const start = Math.ceil((Date.now() + ABOUT_TO_START_MS) / MINUTE_MS) * MINUTE_MS;
  const isLastMinuteOfDay =
    new Date(start).getUTCDate() !== new Date(start + MINUTE_MS).getUTCDate();
  return isLastMinuteOfDay ? start + MINUTE_MS : start;
};

const replanMealToStartAt = async (
  world: ScenarioWorld,
  title: string,
  startsAt: number,
): Promise<void> => {
  const iso = new Date(startsAt).toISOString();
  await changePlannedMeal(world, { startTime: iso.slice(11, 16) });
  await movePlannedMealToDate(world, iso.slice(0, 10));
  await eventually(
    async () => {
      const starts = (await eventsIn(world, MEAL_PLAN_CALENDAR))
        .filter((event) => event.title === title)
        .map((event) => Date.parse(event.startsAt));
      expect(starts).toEqual([startsAt]);
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
  world.mealDueAt = startsAt;
};

const renamePlannedMeal = async (world: ScenarioWorld, title: string): Promise<void> => {
  const meal = knownMeal(world);
  const published = await world.api.post(`${MEALS_PATH}/${meal.id}/versions`, {
    headers: bearer(personOf(world, "food")),
    data: {
      title,
      servings: 2,
      ingredients: [{ ingredientId: await ensureOats(world), quantity: 50 }],
      basedOnVersion: meal.versionNumber,
    },
  });
  expect(published.status()).toBe(201);
  const { versionNumber } = (await published.json()) as FoodMealVersionBody;
  await changePlannedMeal(world, { versionNumber });
};

When(
  /^the person selects the (Meals|Lists) filter in the notifications (popover|page|modal)$/,
  async ({ page, world }, filter: string, surface: string) => {
    await signInToWeb(page, world);
    await openSurface(page, surface);
    await chooseFilter(surfaceOf(page, surface), filter);
  },
);

const expectEmptySurface = async (page: Page, surface: string): Promise<void> => {
  await expect(surfaceOf(page, surface).getByTestId("notifications-empty-state")).toBeVisible();
  await expect(surfaceOf(page, surface).getByTestId("notification-card")).toHaveCount(0);
};

Then(
  /^the notifications (popover|page|modal) says there are no meal notifications$/,
  async ({ page }, surface: string) => {
    await expectEmptySurface(page, surface);
    await captureScreen(
      page,
      `meals empty ${surface}`,
      FEATURE,
      () => showSelectedMealsFilter(page, surface),
      { phone: surface === "page" },
    );
  },
);

Then(
  /^the notifications (popover|page|modal) says there are no list notifications$/,
  async ({ page }, surface: string) => {
    await expectEmptySurface(page, surface);
    await expect(surfaceOf(page, surface).getByTestId("notifications-filter-category")).toHaveValue(
      "lists",
    );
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
  async ({ world, $testInfo }, prepWord: string | null, title: string) => {
    await waitForMealNotice(world, $testInfo, noticeTypeOf(prepWord), title);
  },
);

Then(
  /^the meal (prep )?notification is listed under Meals and not under Calendar$/,
  async ({ world }, prepWord: string | null) => {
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
  await captureScreen(page, "meal notification", FEATURE, () => expect(card).toBeVisible());
  await card.getByRole("button", { name: "Open planner" }).click();
});

Then("the meal planner shows the day of the meal", async ({ page, world }) => {
  const { date } = knownPlanItem(world);
  await expect(page).toHaveURL(`${webBaseUrl()}/meals/planner?date=${date}`);
  await expect(page.getByTestId(`meal-planner-dinner-${date}`)).toContainText("Stew");
});

Given("the meal event {string} is about to start", async ({ world }, title: string) => {
  const startsAt = Date.now() + ABOUT_TO_START_MS;
  await startMealEventAt(world, title, startsAt);
  world.mealDueAt = startsAt;
});

Then("the meal event {string} is gone before its start", async ({ world }, title: string) => {
  await eventually(
    async () => {
      const titles = (await eventsIn(world, MEAL_PLAN_CALENDAR)).map((event) => event.title);
      expect(titles).not.toContain(title);
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
  expect(Date.now()).toBeLessThan(knownMealDueAt(world));
});

When(
  "the meal event {string} becomes due after that start",
  async ({ world, $testInfo }, title: string) => {
    allowScenarioTime($testInfo, LONG_REMINDER_SCENARIO_TIMEOUT_MS);
    const startsAt = Math.max(knownMealDueAt(world), Date.now()) + LONGER_THAN_REMINDER_POLL_MS;
    await startMealEventAt(world, title, startsAt);
    await waitForMealNotice(
      world,
      $testInfo,
      "meal-reminder",
      title,
      startsAt - Date.now() + REMINDER_TIMEOUT_MS,
    );
  },
);

When(
  "the person brings the planned meal {string} forward to start in a moment",
  async ({ world }, title: string) => {
    await replanMealToStartAt(world, title, nextPlannableStart());
  },
);

When(
  "the person puts the start of the planned meal {string} back by a minute",
  async ({ world }, title: string) => {
    const earlierStart = knownMealDueAt(world);
    await replanMealToStartAt(world, title, earlierStart + MINUTE_MS);
    expect(Date.now()).toBeLessThan(earlierStart);
  },
);

Then(
  "the person is told about {string} only at its new start",
  async ({ world, $testInfo }, title: string) => {
    allowScenarioTime($testInfo, LONG_REMINDER_SCENARIO_TIMEOUT_MS);
    const startsAt = knownMealDueAt(world);
    await waitForMealNotice(
      world,
      $testInfo,
      "meal-reminder",
      title,
      startsAt - Date.now() + REMINDER_TIMEOUT_MS,
    );
    const notices = (await mealNoticesOf(world, "food")).filter(
      (notice) => notice.type === "meal-reminder" && notice.data?.title === title,
    );
    expect(notices).toHaveLength(1);
    expect(Date.parse(notices[0]?.createdAt ?? "")).toBeGreaterThanOrEqual(startsAt);
  },
);

When("the person renames the planned meal to {string}", async ({ world }, title: string) => {
  await renamePlannedMeal(world, title);
});

Then("the planned meal is now the event {string}", async ({ world }, title: string) => {
  await mealEventNamed(world, title);
});

Given(
  "the person has removed the reminder of the meal event {string}",
  async ({ world }, title: string) => {
    const eventId = await mealEventNamed(world, title);
    const response = await changeEvent(world.api, personOf(world, "food").session, eventId, {
      reminderOffsetsMinutes: [],
    });
    expect(response.status()).toBe(200);
  },
);

Then("the meal event {string} has no reminder", async ({ world }, title: string) => {
  const eventId = await mealEventNamed(world, title);
  const response = await readEvent(world.api, personOf(world, "food").session, eventId);
  expect((await eventBodyOf(response)).reminderOffsetsMinutes).toEqual([]);
});

Then("the person has no meal notification naming {string}", async ({ world }, title: string) => {
  const titles = (await mealNoticesOf(world, "food")).map((notice) => notice.data?.title);
  expect(titles).not.toContain(title);
});

Then(
  "the person still has a meal notification naming {string}",
  async ({ world }, title: string) => {
    const titles = (await mealNoticesOf(world, "food")).map((notice) => notice.data?.title);
    expect(titles).toContain(title);
  },
);
