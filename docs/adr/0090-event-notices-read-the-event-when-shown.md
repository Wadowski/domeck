# 0090. Event notices read the event when shown

- **Status:** Accepted

## Context

An `event-reminder` and an `event-invited` notice carry only the event id ([ADR 0026](0026-notifications-map-domain-facts.md)). The inbox showed the generic title "Event reminder" or "Event invitation", so a person could not tell which event a notice meant without opening it. Meal notices already name the meal in their title ([ADR 0088](0088-meal-reminder-notices.md)).

The name and the time of an event can change after the notice is made: the host renames the event or moves it, or deletes it, or removes a guest. The person may also lose access to a family event when they leave the family. The notice must not show a name or time the person can no longer see.

## Decision

- We will show the event name and start in the title of `event-reminder` and `event-invited` notices. The web client reads them from the calendar's own read route, `GET /events/:id`, when it shows the notice. The notice data stays `{ eventId }`.
- We will not copy the name or the time into the notice, into the outbox, into a new event version or into logs. The calendar read decides visibility, so a rename, a move, a deletion and a removed guest or family member are correct with no extra code.
- A notice whose event the viewer can no longer see (the read answers not found) shows the generic title, the body "This event is no longer available." and no View Event button. No detail of the event appears.
- While the event is loading, or when the read fails for another reason, the generic title, the generic body and View Event stay.
- The viewer's time zone is the saved calendar zone when one is set, else the browser zone. The client reads the zone once and shares that request between concurrent notices.
- The event name and start are shown in English only for now.

Alternatives considered and not chosen:

- (a) Copy the name and the time into new event versions (`calendar-reminder-due-v2` and an invited v2). The copy goes stale after a rename or a move. Every copy must be withdrawn when the event is deleted or the person loses access. It needs new event versions and a migration.
- (b) A calendar projection inside the notifications module. It must repeat the calendar's visibility rules (guests, families) in a second module.
- (c) A new batch summary route. It is not needed for the at most 20 notices on one inbox page.

## Consequences

- Each calendar notice shown in the inbox, popover or mobile modal makes one request to the calendar read. An inbox page of at most 20 notices makes at most 20 requests, within the global limit of 300 requests per minute. If that becomes a problem, a batch route can be added later without changing this decision.
- The inbox text follows a rename and a move the next time the list is shown. Unlike meal notices ([ADR 0088](0088-meal-reminder-notices.md)), an event notice has no copy that is kept in step.
- A deleted event, or one the viewer can no longer see, shows no detail at all.
- The calendar reminder contract ([ADR 0030](0030-calendar-reminder-dispatch.md)) and the event versions stay unchanged.
- Web push, when it exists ([ADR 0024](0024-browser-notifications-web-push.md)), must not send this text from the notice data alone. The server resolves the name and the time at send time, for the recipient, and sends nothing detailed when the recipient cannot see the event. This rule binds that later channel.
- Nothing is stored. No migration, no event version and no server code changes.
