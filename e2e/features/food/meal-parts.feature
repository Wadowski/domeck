# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meals inside meals

  A meal can include other meals as parts, directly or through other meals. The meal
  details group the ingredients and steps by the meal they come from. A meal that would
  contain itself, directly or through other meals, is refused.

  @ui @screen:meal-editor
  Scenario: A person includes another meal in the editor
    Given a signed-in person
    And the person has created the meal "Tomato sauce"
    When the person adds the meal "Tomato sauce" to a new meal titled "Pasta night" in the editor
    Then the editor lists the included meal "Tomato sauce"

  @module:food
  Scenario: A saved meal shows the included meal as a group in its details
    Given a signed-in person
    And the person has created the meal "Tomato sauce"
    When the person creates a meal in the editor titled "Pasta night" that includes the meal "Tomato sauce"
    Then the meal details of "Pasta night" show the group "Tomato sauce"

  @ui @screen:meal-details
  Scenario: Meal details group ingredients and steps by meal
    Given a signed-in person
    And the person has created the meal "Tomato sauce" with the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the person has created the meal "Pasta night" that includes "Tomato sauce" with the ingredient "Basil" and the step "Tear the basil"
    When the person opens the meal details for "Pasta night"
    Then the group "Tomato sauce" lists the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the group "Added in this meal" lists the ingredient "Basil" and the step "Tear the basil"

  @ui @screen:meal-details
  Scenario: The group title of an included meal opens that meal
    Given a signed-in person
    And the person has created the meal "Tomato sauce" with the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the person has created the meal "Pasta night" that includes "Tomato sauce" with the ingredient "Basil" and the step "Tear the basil"
    When the person opens the meal details for "Pasta night"
    Then the group title "Tomato sauce" opens the meal "Tomato sauce"

  @ui @screen:meal-editor
  Scenario: A meal that would contain itself, directly or through other meals, is refused
    Given a signed-in person
    And the person has created the meal "Tomato sauce"
    And the person has created the meal "Pasta night" that includes "Tomato sauce" with the ingredient "Basil" and the step "Tear the basil"
    When the person edits the meal "Tomato sauce" in the editor and includes the meal "Pasta night" and saves it
    Then the editor says "A meal you added already includes this meal."

  @module:food
  Scenario: Nutrition and allergens of a meal include the meals inside it
    Given a signed-in person
    And the person has the ingredient "Oats" with the allergen "gluten"
    And the person has the ingredient "Milk" with the allergen "milk"
    And the person has created the meal "Porridge base" with the ingredients "80 g Oats, 200 g Milk" and 2 servings
    And the person has created the meal "Breakfast bowl" that only includes "Porridge base"
    When the person opens the nutrition of version 1 of "Breakfast bowl"
    Then the allergens are "gluten" and "milk"

  @module:food
  Scenario: Planning a meal creates the early-prep reminder of a step from an included meal
    Given a signed-in person
    And the person has created the meal "Tomato sauce" with the prep step "Simmer sauce" 2 hours ahead
    And the person has created the meal "Pasta night" that only includes "Tomato sauce"
    When the person plans the meal in 10 days as "dinner" at "18:00"
    Then the person's "Meal plan" calendar has the event "Simmer sauce for dinner: Pasta night" at "16:00" on the day of the meal

  @module:food
  Scenario: A meal cannot include a meal that is archived
    Given a signed-in person
    And the person has created the meal "Tomato sauce" with the ingredient "Tomatoes" and the step "Simmer the sauce"
    And the person has archived the meal
    When the person tries to create the meal "Pasta night" that only includes "Tomato sauce"
    Then it is refused with "MEAL_PART_ARCHIVED"
