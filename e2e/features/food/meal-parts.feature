# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meals inside meals

  A meal can include other meals as parts. The meal details group the ingredients and
  steps by the meal they come from. A meal that would include itself is refused.

  @ui @wip @screen:meal-editor
  Scenario: A person includes another meal in the editor
    Given a signed-in person
    And the person has created the meal "Tomato sauce"
    When the person creates a meal in the editor titled "Pasta night" that includes the meal "Tomato sauce"
    Then the meal details of "Pasta night" show the group "Tomato sauce"

  @ui @wip @screen:meal-details
  Scenario: Meal details group ingredients and steps by meal
    Given a signed-in person
    And the person has created the meal "Tomato sauce" with the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the person has created the meal "Pasta night" that includes "Tomato sauce" with the ingredient "Basil" and the step "Tear the basil"
    When the person opens the meal details for "Pasta night"
    Then the group "Tomato sauce" lists the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the group "This meal" lists the ingredient "Basil" and the step "Tear the basil"
    And the group title "Tomato sauce" opens the meal "Tomato sauce"

  @ui @wip
  Scenario: A meal that would contain itself is refused
    Given a signed-in person
    And the person has created the meal "Tomato sauce"
    And the person has created the meal "Pasta night" that includes "Tomato sauce" with the ingredient "Basil" and the step "Tear the basil"
    When the person edits the meal "Tomato sauce" in the editor and includes the meal "Pasta night" and saves it
    Then the editor says "A meal you added already includes this meal."
