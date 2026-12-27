# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notifications
Feature: Meal notifications

  A person is told when a planned meal or one of its prep steps is due, under a Meals filter of its own.

  @wip @ui @screen:notifications-meals-empty
  Scenario Outline: Each surface offers the Meals filter and says when there is nothing to show
    Given a signed-in person
    When the person selects the Meals filter in the notifications <surface>
    Then the notifications <surface> says there are no meal notifications

    Examples:
      | surface |
      | popover |
      | page    |
      | modal   |

  @wip
  Scenario: A due meal gives a notification that names it
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the meal event "Dinner: Stew" becomes due
    Then the person gets a meal notification naming "Dinner: Stew"
    And the meal notification is listed under Meals and not under Calendar

  @wip
  Scenario: A due prep step gives a notification that names the step and the meal
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 14 days ahead
    When the person plans the meal in 2 days as "dinner" at "18:00"
    Then the person gets a meal prep notification naming "Start now: Chop onions for dinner: Stew"
    And the meal prep notification is listed under Meals and not under Calendar

  @wip
  Scenario: Only the assigned member is told about a family meal
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And both people have a "Meal plan" calendar
    And the person has created the meal "Stew" with the prep step "Chop onions" 14 days ahead
    When the person plans the family meal in 2 days as "dinner" to be eaten by the person
    Then the person gets a meal prep notification naming "Start now: Chop onions for dinner: Stew"
    And the other person gets no meal notification

  @wip @ui
  Scenario: Opening a meal notification shows the planner on the meal's day
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person opens the meal notification "Dinner: Stew"
    Then the meal planner shows the day of the meal

  @wip
  Scenario: Removing a planned meal removes its delivered notification
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person removes the planned meal
    Then the person has no meal notifications

  @wip
  Scenario: Moving a planned meal removes its old notification
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person moves the planned meal to the day 12 days from today
    Then the person has no meal notifications
