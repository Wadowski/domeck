# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:identity @ui
Feature: Content pages share one centered column

  Single-column pages in the app shell (apps and notifications) use the same
  centered column as settings and family pages, so the content sits at one
  width on a laptop and fills the screen on a phone. On a laptop, calendar
  management keeps the calendar list beside the open page instead.

  Scenario: Content pages share one centered column on desktop
    Given I am signed in
    When I open each content page on a laptop
    Then every opened page shows one centered column of the shared width

  Scenario: Calendar management keeps the calendar list beside the open page
    Given I am signed in
    When I open each calendar management page on a laptop
    Then every opened page shows the calendar list beside it

  Scenario: Content pages do not scroll sideways on a phone
    Given I am signed in
    When I open each content page on a phone
    Then no opened page scrolls sideways
