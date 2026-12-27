# 0087. Meal reminder notices

- **Status:** Accepted

## Context

Prep events had a reminder at their start and notified as `event-reminder` notices in the `calendar` category. Meal events had no reminder, so they never notified. People want to be told about meals and prep steps, to filter those notices on their own, and to open them in the meal planner.

The calendar module knows which events come from the meal plan (`calendar.source_link`, [ADR 0080](0080-meal-plan-prep-events.md)). Notifications maps facts to notices ([ADR 0026](0026-notifications-map-domain-facts.md)) and reads no other module's data. A delivered notice had never been deleted.

## Decision

We will give each meal event a reminder at its start, as prep events have, and backfill it for upcoming meals. A person changes or removes it per event, and there is no global setting.

The calendar module decides that a due reminder belongs to a meal or prep event and publishes `calendar-meal-reminder-due-v1` instead of `calendar-reminder-due-v1`. The fact carries the meal plan's title of the event, read when the reminder is due, so a meal renamed before then is named by its current name. Notifications stores it as a `meal-reminder` or `meal-prep-reminder` notice in the `meals` category.

We will delete a delivered meal or prep notice when its event is removed or its start or planned date changes. The calendar publishes `calendar-meal-reminder-withdrawn-v1`, and notifications handles both facts in one subscription, so they apply in outbox order. A rename alone leaves a delivered notice as it was, as a mention notice keeps the name of its time ([ADR 0057](0057-note-mentions.md)).

The stream gets a `notifications-changed` signal ([ADR 0061](0061-ephemeral-live-signals-on-the-notifications-stream.md)), so open inboxes reload after a deletion.

## Consequences

- Meal names and prep step labels are copied into the event outbox and into the assigned person's inbox ([privacy statement](../privacy.md)).
- A person with many planned meals gets many notices. They can remove the reminder of one event.
- An inbox that reloads after a deletion starts again from its first page.
- A guest's own reminder on a meal event stays a calendar notice.
- Prep events that notified before this change keep their `event-reminder` notices.
