# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Creating a missing ingredient

  A person who searches for an ingredient that does not exist can create it
  without losing the meal they are writing. The new ingredient is added to the
  meal, and the meal draft stays as the person left it.

  @ui @a11y @screen:meal-editor-missing-ingredient
  Scenario: A search that finds nothing offers to create the ingredient
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person searches the meal ingredients for a missing "Quinoa"
    Then the person is offered to create the missing ingredient
    And the meal screen has no serious accessibility violations

  @ui
  Scenario: A new ingredient is added to the unsaved meal
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person titles the unsaved meal "Quinoa bowl"
    And the person searches the meal ingredients for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    And the person chooses the category "Grains"
    And the person saves the ingredient
    Then the unsaved meal is still titled "Quinoa bowl"
    And the unsaved meal lists the missing ingredient

  @ui
  Scenario: Leaving the form keeps the meal draft on a phone
    Given a signed-in person
    When the person opens the meal editor for a new meal on a phone
    And the person titles the unsaved meal "Quinoa bowl"
    And the person searches the meal ingredients for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    And the person leaves the ingredient form without saving
    Then the unsaved meal is still titled "Quinoa bowl"

  @ui @screen:new-ingredient-from-meal
  Scenario: The new ingredient form starts with the searched name
    Given a signed-in person
    When the person opens the meal editor for a new meal
    And the person searches the meal ingredients for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    Then the ingredient name is the searched text

  @ui @screen:ingredient-no-match
  Scenario: The ingredient list offers to create a missing ingredient
    Given a signed-in person
    And ingredients "Rice" and "Oats" exist
    When the person opens the ingredient list
    And the person searches the ingredient list for a missing "Quinoa"
    Then the person is offered to create the missing ingredient

  @ui
  Scenario: The offer on the ingredient list carries the searched name
    Given a signed-in person
    And ingredients "Rice" and "Oats" exist
    When the person opens the ingredient list
    And the person searches the ingredient list for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    Then the ingredient name is the searched text

  @ui
  Scenario: Creating a missing ingredient while editing a saved meal keeps the unsaved changes
    Given a signed-in person
    And the person has created the meal "Oat porridge" with the steps "Cook the oats" and "Serve warm"
    When the person opens the meal in the editor
    And the person titles the unsaved meal "Quinoa bowl"
    And the person searches the meal ingredients for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    And the person chooses the category "Grains"
    And the person saves the ingredient
    Then the unsaved meal is still titled "Quinoa bowl"
    And the unsaved meal lists the missing ingredient

  @ui
  Scenario: Cancelling the new ingredient form returns to the unsaved meal
    Given a signed-in person
    And the person has created the meal "Oat porridge" with the steps "Cook the oats" and "Serve warm"
    When the person opens the meal in the editor
    And the person titles the unsaved meal "Quinoa bowl"
    And the person searches the meal ingredients for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    And the person cancels the ingredient form
    Then the unsaved meal is still titled "Quinoa bowl"
    And the unsaved meal does not list the missing ingredient

  @ui
  Scenario: Saving a new ingredient from the ingredient list returns to the list
    Given a signed-in person
    And ingredients "Rice" and "Oats" exist
    When the person opens the ingredient list
    And the person searches the ingredient list for a missing "Quinoa"
    And the person follows the offer to create the ingredient
    And the person chooses the category "Grains"
    And the person saves the ingredient
    Then the person is back on the ingredient list
