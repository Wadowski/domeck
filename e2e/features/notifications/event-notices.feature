# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notifications
Feature: Calendar notices name the event and say when it is

  Event reminder and invitation notices show the event name and its start, read from the
  calendar when the notice is shown. A renamed or moved event shows its current name and time.
  A deleted event, or one the viewer can no longer see, shows no details of it.

  @ui @screen:notifications-event-notices
  Scenario: A reminder and an invitation name the event and say when it is
    Given Anna is signed in
    And Tom and Anna share a family
    And she has a reminder for "Dentist" starting now
    And Tom has invited her to "Picnic" tomorrow at 12:00
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows a notice "Dentist, today" at the time it started
    And the notifications popover shows a notice "Picnic, tomorrow" at 12:00
    And the notifications popover is captured with its named notices

  Scenario: The notifications page names the event and says when it is
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to "Picnic" tomorrow at 12:00
    When Anna opens the notifications page on a desktop screen
    Then the notifications page shows a notice "Picnic, tomorrow" at 12:00

  Scenario: An all-day event is named with its day
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to the all-day event "Holiday" tomorrow
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows a notice "Holiday, tomorrow"

  Scenario: A multi-day all-day event is named with the day it starts
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to the all-day event "Camp" starting tomorrow and lasting three days
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows a notice "Camp, tomorrow"

  Scenario: An event several days ahead is named with its date
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to "Picnic" five days from now at 12:00
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows a notice "Picnic" dated five days from now at 12:00

  Scenario: A renamed and moved event is shown as it is now
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to "Picnic" tomorrow at 12:00
    And Tom renames it to "Barbecue" and moves it to 15:00
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover shows a notice "Barbecue, tomorrow" at 15:00

  Scenario: A deleted event shows no details
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to "Picnic" tomorrow at 12:00
    And Tom deletes the invited event "Picnic"
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover says the event is no longer available
    And the notifications popover does not mention "Picnic"
    And the notifications popover offers no View Event action

  Scenario: A removed guest sees no details of the event
    Given Anna is signed in
    And Tom and Anna share a family
    And Tom has invited her to "Picnic" tomorrow at 12:00
    And Tom removes Anna as a guest of "Picnic"
    When Anna opens the notifications popover from the bell on a desktop screen
    Then the notifications popover says the event is no longer available
    And the notifications popover does not mention "Picnic"
    And the notifications popover offers no View Event action

  Scenario: On a phone the notices name the event and say when it is
    Given Anna is signed in
    And Tom and Anna share a family
    And she has a reminder for "Dentist" starting now
    And Tom has invited her to "Picnic" tomorrow at 12:00
    And Anna signs in on a phone
    When Anna opens the notifications modal from the bell on a phone
    Then the notifications modal shows a notice "Dentist, today" at the time it started
    And the notifications modal shows a notice "Picnic, tomorrow" at 12:00
