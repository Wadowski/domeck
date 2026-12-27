# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notifications
Feature: Meal notifications

  A person is told when a planned meal or one of its prep steps is due, under a Meals filter of its own.

  @ui @screen:notifications-meals-empty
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
  Scenario Outline: Each surface offers the Lists filter and says when there is nothing to show
    Given a signed-in person
    When the person selects the Lists filter in the notifications <surface>
    Then the notifications <surface> says there are no list notifications

    Examples:
      | surface |
      | popover |
      | page    |
      | modal   |

  Scenario: A due meal gives a notification that names it
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the meal event "Dinner: Stew" becomes due
    Then the person gets a meal notification naming "Dinner: Stew"
    And the meal notification is listed under Meals and not under Calendar

  Scenario: A due prep step gives a notification that names the step and the meal
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 14 days ahead
    When the person plans the meal in 2 days as "dinner" at "18:00"
    Then the person gets a meal prep notification naming "Start now: Chop onions for dinner: Stew"
    And the meal prep notification is listed under Meals and not under Calendar

  Scenario: Only the assigned member is told about a family meal
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And both people have a "Meal plan" calendar
    And the person has created the meal "Stew" with the prep step "Chop onions" 14 days ahead
    When the person plans the family meal in 2 days as "dinner" to be eaten by the person
    Then the person gets a meal prep notification naming "Start now: Chop onions for dinner: Stew"
    When the meal event "Dinner: Stew" becomes due
    Then the person gets a meal notification naming "Dinner: Stew"
    And the other person gets no meal notification

  @ui
  Scenario: Opening a meal notification shows the planner on the meal's day
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person opens the meal notification "Dinner: Stew"
    Then the meal planner shows the day of the meal

  Scenario: Removing a planned meal removes its delivered notification
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person removes the planned meal
    Then the person has no meal notifications

  Scenario: Moving a planned meal removes its old notification
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person moves the planned meal to the day 12 days from today
    Then the person has no meal notifications

  Scenario: A planned meal that is moved before it starts is told at its new start only
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person brings the planned meal "Dinner: Stew" forward to start in a moment
    And the person puts the start of the planned meal "Dinner: Stew" back by a minute
    Then the person is told about "Dinner: Stew" only at its new start

  Scenario: A planned meal removed before it starts is not told
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 11 days as "lunch" at "12:00"
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" is about to start
    When the person removes the planned meal
    Then the meal event "Dinner: Stew" is gone before its start
    When the meal event "Lunch: Stew" becomes due after that start
    Then the person has no meal notification naming "Dinner: Stew"

  Scenario: A family member unassigned before the meal starts is not told
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And both people have a "Meal plan" calendar
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the family meal in 11 days as "lunch" to be eaten by the person
    And the person has planned the family meal in 10 days as "dinner" to be eaten by the person
    And the meal event "Dinner: Stew" is about to start
    When the person changes the family meal to be eaten by the other person
    Then the meal event "Dinner: Stew" is gone before its start
    When the meal event "Lunch: Stew" becomes due after that start
    Then the person has no meal notification naming "Dinner: Stew"

  Scenario: A meal renamed before it starts is told by its current name
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person renames the planned meal to "Soup"
    And the meal event "Dinner: Soup" becomes due
    Then the person gets a meal notification naming "Dinner: Soup"

  Scenario: A delivered meal notification keeps the name it was delivered with
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 11 days as "lunch" at "12:00"
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the meal event "Dinner: Stew" has become due
    When the person renames the planned meal to "Soup"
    Then the planned meal is now the event "Dinner: Soup"
    When the meal event "Lunch: Stew" becomes due
    Then the person still has a meal notification naming "Dinner: Stew"
    And the person has no meal notification naming "Dinner: Soup"

  Scenario: A removed meal reminder is not brought back by a plan update
    Given a signed-in person
    And the person has created the meal "Stew" with the prep step "Chop onions" 2 hours ahead
    And the person has planned the meal in 11 days as "lunch" at "12:00"
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has removed the reminder of the meal event "Dinner: Stew"
    When the person brings the planned meal "Dinner: Stew" forward to start in a moment
    Then the meal event "Dinner: Stew" has no reminder
    When the meal event "Lunch: Stew" becomes due after that start
    Then the person has no meal notification naming "Dinner: Stew"
