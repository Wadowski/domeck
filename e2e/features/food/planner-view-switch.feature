# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Planner view switch

  The switch between the plan and the nutrition of the meal planner stays at the
  same place and keeps its size on both views.

  Background:
    Given a signed-in person

  @ui @wip
  Scenario: The view switch stays in place on a desktop
    Given there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition totals are shown
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place on a phone
    Given there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition totals are shown
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place when there is nothing planned on a desktop
    Given there are no meals yet
    When the person opens the meal planner showing the week of "2026-03-02"
    Then the planner offers to create a meal
    When the person notes where the view switch is
    And the person switches to the nutrition view
    Then the screen says no meals are planned
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place when there is nothing planned on a phone
    Given another signed-in person
    And the two people are in one family
    And there are no meals yet
    When the person opens the meal planner showing the week of "2026-03-02" on a phone
    Then the planner offers to create a meal
    When the person notes where the view switch is
    And the person switches to the nutrition view
    Then the screen says no meals are planned
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place while the plan and totals load on a desktop
    Given the planned meals are slow to load
    And the nutrition totals are slow to load
    When the person opens the meal planner showing the week of "2026-03-02"
    Then the planner shows that it is loading
    When the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition screen shows that it is loading
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place while the plan and totals load on a phone
    Given another signed-in person
    And the two people are in one family
    And the planned meals are slow to load
    And the nutrition totals are slow to load
    When the person opens the meal planner showing the week of "2026-03-02" on a phone
    Then the planner shows that it is loading
    When the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition screen shows that it is loading
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place without a family on a desktop
    Given there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the planner of the week of "2026-03-02" on a desktop
    And the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition totals are shown
    And the view switch has not moved

  @ui @wip
  Scenario: The view switch stays in place without a family on a phone
    Given there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner showing the week of "2026-03-02" on a phone
    And the person notes where the view switch is
    And the person switches to the nutrition view
    Then the nutrition totals are shown
    And the view switch has not moved
