// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { calendarSectionTitled } from "../support/calendar-section.js";
import { createCalendar } from "../support/factories/calendar.js";
import { createTimedEvent } from "../support/factories/calendar-events.js";
import { bearer, memberSessionOf } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { waitForFamilyCalendarAccess } from "../support/wait-for-family-calendar-access.js";
import { worldFamilyNamed } from "../support/world-family-named.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "calendar-sections";
const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 375, height: 812 };
const SHARED_CALENDAR_NAME = "Chores";

const sharedCalendarKey = (familyName: string): string =>
  `${SHARED_CALENDAR_NAME} of ${familyName}`;

const todayAtNoon = (minutes: string): string =>
  `${new Date().toISOString().slice(0, 10)}T12:${minutes}:00Z`;

const openMonth = async (page: Page): Promise<void> => {
  await page.setViewportSize(DESKTOP);
  await page.goto(`${webBaseUrl()}/calendar/month`);
  await expect(page.getByTestId("calendar-sidebar")).toBeVisible();
};

const openFilter = async (page: Page): Promise<void> => {
  await page.setViewportSize(PHONE);
  await page.goto(`${webBaseUrl()}/calendar`);
  await page.getByRole("button", { name: /^Calendar filter/ }).click();
  await expect(page.getByRole("group", { name: "Calendar filter" })).toBeVisible();
};

const openManageScreen = async (page: Page): Promise<void> => {
  await page.goto(`${webBaseUrl()}/calendar/calendars`);
  await expect(page.getByTestId("calendar-list")).toBeVisible();
};

const sidebarSection = (page: Page, title: string): Locator =>
  calendarSectionTitled(page, page.getByTestId("calendar-sidebar"), title);

const filterSection = (page: Page, title: string): Locator =>
  calendarSectionTitled(page, page.getByRole("group", { name: "Calendar filter" }), title);

const manageSection = (page: Page, title: string): Locator =>
  calendarSectionTitled(page, page.getByTestId("calendar-list"), title);

const headerOf = (section: Locator, title: string): Locator =>
  section.getByRole("button", { name: title, exact: true });

const expectSectionTitles = async (scope: Locator, titles: string[]): Promise<void> => {
  await expect(scope.getByTestId(/^calendar-section-/).locator(":scope > button")).toHaveText(
    titles,
  );
};

const eventChip = (page: Page, title: string): Locator =>
  page.locator('[data-testid^="month-event-chip-"]').filter({ hasText: title });

const pickerOf = (page: Page): Locator => page.getByTestId("new-event-modal").locator("select");

const violationsInBothThemes = async (page: Page, screen: string): Promise<string[]> => {
  const violations: string[] = [];
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    violations.push(
      ...(await blockingViolationDescriptions(page)).map((item) => `${scheme} ${screen}: ${item}`),
    );
  }
  return violations;
};

const addFamily = async (world: ScenarioWorld, name: string): Promise<void> => {
  const response = await world.api.post("/api/families", {
    headers: bearer(memberSessionOf(world)),
    data: { name },
    failOnStatusCode: false,
  });
  expect(response.status(), `could not create the family "${name}"`).toBe(201);
  world.families.push((await response.json()) as { id: string; name: string });
  await waitForFamilyCalendarAccess(world, name);
};

Given("I also have a family named {string}", async ({ world }, name: string) => {
  await addFamily(world, name);
});

Given("each of my two families has a calendar named {string}", async ({ world }, name: string) => {
  for (const family of world.families) {
    await waitForFamilyCalendarAccess(world, family.name);
    const calendar = await createCalendar(world.api, memberSessionOf(world), {
      name,
      color: "teal",
      familyId: family.id,
    });
    world.calendarIds = { ...world.calendarIds, [sharedCalendarKey(family.name)]: calendar.id };
  }
});

Given(
  "the {string} calendar of {string} has the event {string} today",
  async ({ world }, _calendar: string, family: string, title: string) => {
    const calendarId = world.calendarIds?.[sharedCalendarKey(worldFamilyNamed(world, family).name)];
    if (calendarId === undefined) {
      throw new Error(`The family "${family}" has no shared calendar in this scenario.`);
    }
    const response = await createTimedEvent(world.api, memberSessionOf(world), calendarId, {
      title,
      startsAt: todayAtNoon("00"),
      endsAt: todayAtNoon("30"),
    });
    expect(response.status(), `could not create the event "${title}"`).toBe(201);
  },
);

When("I open the month calendar on a desktop screen", async ({ page }) => {
  await openMonth(page);
});

Then(
  "the calendar sidebar shows the sections {string}, {string} and {string}",
  async ({ page }, first: string, second: string, third: string) => {
    await expectSectionTitles(page.getByTestId("calendar-sidebar"), [first, second, third]);
    await captureScreen(page, "sidebar sections", FEATURE, undefined, { phone: false });
  },
);

Then(
  "the sidebar section {string} lists {string}",
  async ({ page }, title: string, name: string) => {
    await expect(
      sidebarSection(page, title).getByRole("checkbox", { name, exact: true }),
    ).toBeVisible();
  },
);

When("I collapse the sidebar section {string}", async ({ page }, title: string) => {
  await headerOf(sidebarSection(page, title), title).click();
});

When("I expand the sidebar section {string}", async ({ page }, title: string) => {
  await headerOf(sidebarSection(page, title), title).click();
});

Then("the sidebar section {string} is collapsed", async ({ page }, title: string) => {
  const section = sidebarSection(page, title);
  await expect(headerOf(section, title)).toHaveAttribute("aria-expanded", "false");
  await expect(section.getByRole("checkbox")).toHaveCount(0);
  await captureScreen(page, "sidebar collapsed section", FEATURE, undefined, { phone: false });
});

When(
  "I untick {string} in the sidebar section {string}",
  async ({ page }, name: string, title: string) => {
    await sidebarSection(page, title).getByRole("checkbox", { name, exact: true }).uncheck();
  },
);

Then(
  "{string} stays unticked in the sidebar section {string}",
  async ({ page }, name: string, title: string) => {
    await expect(
      sidebarSection(page, title).getByRole("checkbox", { name, exact: true }),
    ).not.toBeChecked();
  },
);

Then("I see the event {string} on the month calendar", async ({ page }, title: string) => {
  await expect(eventChip(page, title)).toBeVisible();
});

Then("I do not see the event {string} on the month calendar", async ({ page }, title: string) => {
  await expect(eventChip(page, title)).toHaveCount(0);
});

When("I open the calendar filter on a phone", async ({ page }) => {
  await openFilter(page);
});

Then(
  "the calendar filter shows the sections {string}, {string} and {string}",
  async ({ page }, first: string, second: string, third: string) => {
    const filter = page.getByRole("group", { name: "Calendar filter" });
    await expectSectionTitles(filter, [first, second, third]);
    await captureScreen(page, "calendar filter sections", FEATURE, undefined, { phone: false });
  },
);

When(
  "I untick {string} in the filter section {string}",
  async ({ page }, name: string, title: string) => {
    await filterSection(page, title).getByRole("checkbox", { name, exact: true }).uncheck();
  },
);

When("I collapse the filter section {string}", async ({ page }, title: string) => {
  const section = filterSection(page, title);
  await headerOf(section, title).click();
  await expect(section.getByRole("checkbox")).toHaveCount(0);
});

When("I open the manage calendars screen", async ({ page }) => {
  await openManageScreen(page);
});

Then(
  "the manage calendars screen shows the sections {string}, {string} and {string}",
  async ({ page }, first: string, second: string, third: string) => {
    await expectSectionTitles(page.getByTestId("calendar-list"), [first, second, third]);
    await captureScreen(page, "manage calendars sections", FEATURE);
  },
);

When("I collapse the manage calendars section {string}", async ({ page }, title: string) => {
  await headerOf(manageSection(page, title), title).click();
});

Then("the manage calendars section {string} is collapsed", async ({ page }, title: string) => {
  const section = manageSection(page, title);
  await expect(headerOf(section, title)).toHaveAttribute("aria-expanded", "false");
  await expect(section.getByTestId("calendar-row")).toHaveCount(0);
});

Then(
  "the manage calendars section {string} lists {string}",
  async ({ page }, title: string, name: string) => {
    await expect(
      manageSection(page, title).getByTestId("calendar-row").filter({ hasText: name }),
    ).toBeVisible();
  },
);

When("I start a new event from the calendar", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/calendar`);
  await page.getByRole("button", { name: "New event", exact: true }).click();
  await expect(pickerOf(page)).toBeVisible();
});

Then(
  "the calendar picker offers {string} under {string}",
  async ({ page }, option: string, group: string) => {
    await expect(
      pickerOf(page).locator(`optgroup[label="${group}"] option`).filter({ hasText: option }),
    ).toHaveCount(1);
  },
);

When("I choose the calendar {string} in the picker", async ({ page }, option: string) => {
  await pickerOf(page).selectOption({ label: option });
});

Then("the calendar picker shows {string}", async ({ page }, option: string) => {
  await expect(pickerOf(page).locator("option:checked")).toHaveText(option);
  await captureScreen(page, "new event family calendar", FEATURE);
});

When(
  "I check the calendar sidebar, the calendar filter and the manage calendars screen for accessibility in light and dark theme",
  async ({ page, world }) => {
    await openMonth(page);
    const sidebar = await violationsInBothThemes(page, "sidebar");
    await openFilter(page);
    const filter = await violationsInBothThemes(page, "filter");
    await page.setViewportSize(DESKTOP);
    await openManageScreen(page);
    const manage = await violationsInBothThemes(page, "manage calendars");
    world.accessibilityViolations = [...sidebar, ...filter, ...manage];
  },
);

Then("the manage calendars screen has no horizontal scroll on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await expect
    .poll(() =>
      page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth"),
    )
    .toBe(false);
  await captureScreen(page, "manage calendars long family name", FEATURE, undefined, {
    phone: false,
  });
});
