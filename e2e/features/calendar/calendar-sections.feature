# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @ui
Feature: Calendar sections per family

  A person who belongs to several families sees their calendars in sections,
  their personal ones first and then one section per family, and can collapse
  the sections they do not need.

  Background:
    Given I am a user with a family named "The Smiths"
    And I also have a family named "The Browns"
    And each of my two families has a calendar named "Chores"

  Scenario: The sidebar groups calendars by owner
    When I open the month calendar on a desktop screen
    Then the calendar sidebar shows the sections "Personal", "The Browns" and "The Smiths"
    And the sidebar section "The Browns" lists "Chores"
    And the sidebar section "The Smiths" lists "Chores"

  Scenario: A collapsed section stays collapsed after a reload
    When I open the month calendar on a desktop screen
    And I collapse the sidebar section "The Smiths"
    And I reload the page
    Then the sidebar section "The Smiths" is collapsed
    And the sidebar section "The Browns" lists "Chores"

  Scenario: Hiding one family's calendar keeps the other family's events
    Given the "Chores" calendar of "The Smiths" has the event "Smith bins" today
    And the "Chores" calendar of "The Browns" has the event "Brown bins" today
    When I open the month calendar on a desktop screen
    And I untick "Chores" in the sidebar section "The Smiths"
    Then I see the event "Brown bins" on the month calendar
    And I do not see the event "Smith bins" on the month calendar
    When I collapse the sidebar section "The Smiths"
    And I expand the sidebar section "The Smiths"
    Then "Chores" stays unticked in the sidebar section "The Smiths"
    And I do not see the event "Smith bins" on the month calendar

  Scenario: The phone calendar filter groups calendars by owner
    When I open the calendar filter on a phone
    Then the calendar filter shows the sections "Personal", "The Browns" and "The Smiths"

  Scenario: A collapsed section of the phone calendar filter keeps its calendars hidden
    Given the "Chores" calendar of "The Smiths" has the event "Smith bins" today
    And the "Chores" calendar of "The Browns" has the event "Brown bins" today
    When I open the calendar filter on a phone
    And I untick "Chores" in the filter section "The Smiths"
    And I collapse the filter section "The Smiths"
    Then I see the event "Brown bins" in the agenda
    And I do not see the event "Smith bins" in the agenda

  Scenario: The manage calendars screen groups calendars by owner
    When I open the manage calendars screen
    Then the manage calendars screen shows the sections "Personal", "The Browns" and "The Smiths"

  Scenario: A section of the manage calendars screen can be collapsed
    When I open the manage calendars screen
    And I collapse the manage calendars section "The Browns"
    Then the manage calendars section "The Browns" is collapsed
    And the manage calendars section "The Smiths" lists "Chores"

  Scenario: A section collapsed in the sidebar is collapsed on the manage calendars screen
    When I open the month calendar on a desktop screen
    And I collapse the sidebar section "The Smiths"
    And I open the manage calendars screen
    Then the manage calendars section "The Smiths" is collapsed

  Scenario: The new event picker says which family a calendar belongs to
    When I start a new event from the calendar
    Then the calendar picker offers "Chores · The Browns" under "The Browns"
    And the calendar picker offers "Chores · The Smiths" under "The Smiths"
    When I choose the calendar "Chores · The Smiths" in the picker
    Then the calendar picker shows "Chores · The Smiths"

  Scenario: A long family name does not widen the manage calendars screen on a phone
    Given I also have a family named "The Extraordinarily Long Named Household of Browns and Smiths"
    When I open the manage calendars screen
    Then the manage calendars section "The Extraordinarily Long Named Household of Browns and Smiths" lists "The Extraordinarily Long Named Household of Browns and Smiths"
    And the manage calendars screen has no horizontal scroll on a phone

  @a11y
  Scenario: The calendar sections have no serious accessibility violations in light and dark theme
    When I check the calendar sidebar, the calendar filter and the manage calendars screen for accessibility in light and dark theme
    Then no serious accessibility violations are found
