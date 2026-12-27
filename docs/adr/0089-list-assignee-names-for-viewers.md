# 0089. Assignee names are shown to everyone who can see a list

- **Status:** Accepted

## Context

A list item can name one assignee, the person who is taking care of it ([ADR 0066](0066-lists-module-data-model.md)). The assignee control in the web app lists the people an editor can assign. Until now it offered only "Unassigned" on a personal list that is not shared, and to an edit sharee, because the people list came from the family and from the share list, which only a manager can read. A person who could only view a list saw no assignee at all.

[ADR 0083](0083-list-mentionables-endpoint.md) gives the names of the audience of a list to people with edit access and refuses them to view sharees. [ADR 0023](0023-display-names-visible-to-family-members.md) limits display names to people who share a family. A view sharee of a list who shares no family with the assignee therefore cannot see who the item is assigned to. Showing only "assigned" with no name does not tell that person what they need to know.

The assignee check on write read the caller's own share row. Under row-level security a sharee sees only their own share, so an edit sharee who assigned an item to another sharee got a refusal, although both were in the audience.

## Decision

- We will add `GET /lists/:id/assignees`. It returns the user id and display name of each active person who is assigned to a live item of the list and is still in the list's audience. It returns no email address.
- We will open this read to any access level, including view. A person who cannot see the list gets not found.
- We will decide the audience with the same read that stores list mentions, under the same transaction setting. The assignee check of a write uses that audience, so an edit sharee can assign any person in it: the owner, the family members of a family list, and every share recipient.
- A person who is removed from the list's audience, or whose account is disabled, is not returned. The item still shows as assigned, and the web app shows a generic person icon without a name.
- The name of an assignee is shown to a view sharee as well as to an edit sharee. This is a further exception to [ADR 0023](0023-display-names-visible-to-family-members.md), like the one [ADR 0083](0083-list-mentionables-endpoint.md) makes for edit access, limited to the people a list has assigned.

## Consequences

- A view sharee can read the display names of assigned people, including people who share no family with them. The read gives no other person's name and no email address.
- The owner of a personal list and the family members of a family list are named to a view sharee only when they are assigned to an item.
- An edit sharee can assign any person in the audience, which fixes the refusal of an assignment between two sharees.
- The assignee read adds one query for the assigned ids and one for their names. It uses no new event, migration or table.
- Nothing in this decision changes who may assign, change the list's sharing, or see the audience's names for mentions. [ADR 0083](0083-list-mentionables-endpoint.md) and [ADR 0023](0023-display-names-visible-to-family-members.md) keep their other rules.
