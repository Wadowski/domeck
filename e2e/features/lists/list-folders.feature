# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists
Feature: Lists in personal and family list folders

  A person groups lists into list folders, personal or family, the way notes are grouped.
  List folders nest, can be renamed and moved to the trash, and the trash can bring them back.

  @ui @screen:lists-rail-folders
  Scenario: I create a personal list folder and a list in it
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a desktop screen
    And Anna creates the personal list folder "Work" from the rail
    And Anna creates the list "Project plan" in the list folder "Work"
    Then the rail shows the list folder "Work" under Personal
    And the list folder "Work" shows 1 list

  @ui @screen:lists-new-family-folder
  Scenario: A family with no list folders gets its first one from its section in the rail
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with no list folders
    When Anna opens the lists page on a desktop screen
    And Anna chooses New list folder in the section of the family "Kowalski"
    And Anna saves the new list folder "Chores" in the dialog
    And Ben opens the lists page on a desktop screen
    Then Ben sees the list folder "Chores" under the family "Kowalski"

  @ui @screen:lists-mobile-folders
  Scenario: A family with no list folders gets its first one from the collections screen on a phone
    Given I am signed in as "Anna Kowalska" on a phone
    And Anna and Ben belong to the family "Kowalski" with no list folders
    When Anna opens the lists page on a phone
    And Anna taps New list folder in the collections heading of the family "Kowalski"
    And Anna saves the new list folder "Chores" in the dialog
    Then the collections screen shows the list folder "Chores" under the family "Kowalski"

  @ui @screen:lists-move-to-folder
  Scenario: I move a list between list folders
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a list "Project plan"
    And Anna has a personal list folder "Home"
    When Anna opens the lists page on a desktop screen
    And Anna moves the list "Project plan" to the list folder "Home"
    Then the list folder "Home" shows the list "Project plan"
    And the list folder "Work" shows no list
    And the list "Project plan" is listed in All lists

  @ui @screen:lists-mobile-folder
  Scenario: I open a list folder on a phone and see its subfolder and lists
    Given I am signed in as "Anna Kowalska" on a phone
    And Anna has a personal list folder "Work" with a subfolder "Clients" and a list "Project plan"
    When Anna opens the lists page on a phone
    And Anna opens the list folder "Work" on the phone
    Then the list folder screen shows the subfolder "Clients"
    And the list folder screen shows the list "Project plan"

  @ui @screen:lists-rename-folder
  Scenario: A family member renames a family list folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with a list folder "Chores"
    When Ben opens the lists page on a desktop screen
    And Ben renames the list folder "Chores" to "Household"
    Then Anna sees the list folder "Household" under the family "Kowalski"

  @ui @screen:lists-delete-folder
  Scenario: Deleting a list folder hides its subfolder and lists
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a subfolder "Clients" and a list "Project plan"
    When Anna opens the lists page on a desktop screen
    And Anna deletes the list folder "Work"
    Then the rail does not show the list folder "Work"
    And the list "Project plan" is not listed in All lists

  @ui
  Scenario: A person a list is shared with no longer sees it after its list folder is deleted
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a list "Project plan" shared with "Ben Kowalski"
    When Anna deletes the list folder "Work"
    Then Ben does not see the list "Project plan"

  @ui
  Scenario: A linked event no longer shows a list whose list folder was deleted
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with a list folder "Work" and a list "Project plan"
    And Anna has an event "Kickoff" in a family calendar of "Kowalski"
    And Anna has linked the list "Project plan" to the event "Kickoff"
    And Anna sees the list "Project plan" in the links of the event "Kickoff"
    When Anna deletes the list folder "Work"
    Then Anna sees no list "Project plan" in the links of the event "Kickoff"

  @ui @screen:lists-restore-folder
  Scenario: I restore a deleted list folder from the Trash, and its subfolder and lists show again
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a subfolder "Clients" and a list "Project plan"
    And Anna has deleted the list folder "Work"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Trash" collection
    And Anna restores the list folder "Work" from the Trash
    Then the rail shows the list folder "Work" under Personal
    And the list folder "Work" shows the subfolder "Clients"
    And the list folder "Work" shows the list "Project plan"

  @ui @screen:lists-mobile-restore-folder
  Scenario: I restore a deleted family list folder from the Trash on a phone
    Given I am signed in as "Anna Kowalska" on a phone
    And Anna and Ben belong to the family "Kowalski" with a list folder "Chores"
    And Anna has deleted the list folder "Chores"
    When Anna opens the trash on a phone
    And Anna restores the list folder "Chores" from the Trash
    Then the collections screen shows the list folder "Chores" under the family "Kowalski"

  @ui
  Scenario: A deleted list folder is not restored while a list folder with its name exists
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work"
    And Anna has deleted the list folder "Work"
    And Anna has a personal list folder "Work"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Trash" collection
    And Anna restores the list folder "Work" from the Trash
    Then Anna is told the list folder name is already taken
    And the list folder "Work" stays in the Trash

  @ui
  Scenario: A subfolder deleted on its own stays hidden after its parent is restored
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a subfolder "Clients" and a list "Project plan"
    And Anna has deleted the list folder "Clients"
    And Anna has deleted the list folder "Work"
    When Anna opens the lists page on a desktop screen
    And Anna opens the "Trash" collection
    And Anna restores the list folder "Work" from the Trash
    Then the list folder "Work" does not show the subfolder "Clients"
    And the list folder "Clients" stays in the Trash
    And the list "Project plan" is listed in All lists

  @ui
  Scenario: A list restored from the trash after its list folder was deleted has no folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a list "Project plan"
    And Anna has moved the list "Project plan" to the trash
    And Anna has deleted the list folder "Work"
    When Anna restores the list "Project plan"
    Then the list "Project plan" is listed in All lists
    And the list "Project plan" is in no list folder

  Scenario: List folders nest up to five levels and no deeper
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder chain "Level" four levels deep
    When Anna creates the list folder "Level 5" inside "Level 4"
    Then the list folder is created
    When Anna creates the list folder "Level 6" inside "Level 5"
    Then the list folder is refused as nested too deep

  Scenario: A list folder name cannot repeat a sibling name in any letter case
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work"
    When Anna creates the personal list folder "WORK" at the top level
    Then the list folder name is refused as already taken

  Scenario: A person outside the family cannot rename or delete its list folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with a list folder "Chores"
    And Cara belongs to a family of her own
    When Cara tries to rename the list folder "Chores" to "Stolen"
    Then Cara is told the list folder cannot be found
    When Cara tries to delete the list folder "Chores"
    Then Cara is told the list folder cannot be found

  Scenario: A person outside the family sees no deleted family list folder in the Trash
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with a list folder "Chores"
    And Anna has deleted the list folder "Chores"
    And Cara belongs to a family of her own
    Then Ben's Trash lists the list folder "Chores"
    And Cara's Trash lists no list folder "Chores"

  @ui
  Scenario: A person outside the family sees none of its list folders and cannot add a list to one
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben belong to the family "Kowalski" with a list folder "Chores"
    And Cara belongs to a family of her own
    When Cara opens the lists page on a desktop screen
    Then Cara sees no list folder of the family "Kowalski"
    And Cara cannot create a list in the list folder "Chores"

  @ui
  Scenario: A person a list is shared with sees no list folder
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal list folder "Work" with a list "Project plan" shared with "Ben Kowalski"
    When Ben opens the lists page on a desktop screen
    Then Ben sees the list "Project plan" with no list folder
