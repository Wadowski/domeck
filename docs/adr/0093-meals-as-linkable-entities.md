# 0093. Meals as linkable entities, and links between two items of the same kind

- **Status:** Accepted
- **Amends:** [ADR 0060](0060-generic-linkable-entity-kinds.md) (the pair rules) and [ADR 0071](0071-lists-as-linkable-entities.md) (list-to-list links were refused)

## Context

The link picker offered different types on different screens, and a meal could not be linked at all. A person expects one picker that offers the same types everywhere. [ADR 0060](0060-generic-linkable-entity-kinds.md) makes a kind a plug-in with a list of the kinds it links with. A note could not link to a note, and a list could not link to a list.

Meals are shared by everyone on the server, and have no owner family and no trash.

## Decision

- We will add the kind `meal`, with the title of the current version of the meal.
- Every linkable kind links with every linkable kind, its own included. A link of an item to itself stays refused.
- Relations keeps a projection of meals in `linkable_entity` from `meal-created-v1` and `meal-version-published-v1`. It accepts any newer version, because other meal events that relations does not read also raise the meal version.
- A row level security policy lets every signed-in person read the meal rows, as every person can read the meal library.

## Consequences

- The picker is the same on every screen, and a new kind appears on all of them.
- A meal whose create and publish events were pruned from the outbox before this change has no projection row, so it cannot be linked until its next published version.
- The `LINK_PAIR_NOT_ALLOWED` error stays in the contract for a later kind that does not link with every kind.
