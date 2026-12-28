# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists
Feature: Assigning items

  A person assigns an item on a family list to one family member, so that
  everybody sees who is taking care of it.

  Scenario: I assign an item to a family member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    When Anna assigns the item "Milk" to Ben
    Then Anna sees the item "Milk" assigned to Ben
    And Ben sees the item "Milk" assigned to Ben

  Scenario: An assignment does not send a notice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    When Anna assigns the item "Milk" to Ben
    Then Ben has no unread inbox items

  Scenario: I assign an item on a list I have not shared to myself
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the list "Groceries"
    And Anna assigns the item "Milk" to herself
    Then Anna sees the item "Milk" assigned to herself

  Scenario: I remove the assignee from an item
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And Anna has assigned the item "Milk" to herself
    When Anna opens the list "Groceries"
    And Anna removes the assignee of the item "Milk"
    Then the item "Milk" has no assignee

  Scenario: A person I shared a list with for editing assigns an item to me
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" shared with Ben for editing
    When Ben assigns the item "Milk" to Anna
    And Anna opens the list "Groceries"
    Then Anna sees the item "Milk" assigned to herself

  Scenario: I assign an item on a family list to myself
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    When Anna opens the list "Groceries"
    And Anna assigns the item "Milk" to herself
    Then Anna sees the item "Milk" assigned to herself

  Scenario: A person who can only view a list sees who an item is assigned to
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben has a personal shopping list "Groceries" with the item "Milk"
    And Ben has assigned the item "Milk" to Ben
    And Ben has shared the list "Groceries" with Anna as view
    When Anna opens the shared list "Groceries"
    Then Anna reads the assignee of the item "Milk" as "Ben"

  Scenario: An item assigned to a person who no longer has access still shows as assigned
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" shared with Ben for editing
    And Anna has assigned the item "Milk" to Ben
    When Anna stops sharing the list "Groceries" with Ben
    And Anna opens the list "Groceries"
    Then the item "Milk" shows as assigned without a name

