# 0086. Resync projections after pruned events: re-sent memberships and names, and a first event beyond version 1 is stored as it says

- **Status:** Accepted

## Context

[ADR 0011](0011-restricted-event-access-and-retention.md) prunes delivered events older than the outbox retention (seven days by default). A subscriber that starts later, such as a module installed after a family was created, reads only the retained events. Its projection then has no row for a member whose join was pruned.

The lists module refuses a family list unless its membership projection has the member, so on an upgraded install whose family predates the retention window, every family list creation fails with a row-level security error (OG-369). Notes, files, food, calendar and relations project membership the same way and have the same gap. Their name projections (`lists.user_directory`, `notes.user_directory`, `notifications.user_name`, `food.user_directory`, `family.account_name`) miss every account created before the window.

Two rules made the gap permanent. A first event beyond version 1 was stored as "not a member" and "not an admin", so a member who left and rejoined stayed denied even when the event was delivered again. `applyUserNameChange` threw on a first event beyond version 1, so a retained rename of an older account halted its subscriber.

## Decision

- We will repair a projection that has lost events by re-sending the current state as events, not by copying data between modules. The family module re-sends `family-member-added-v1` for each current member, and the identity module re-sends `user-profile-updated-v1` for each account. Consumers update their own projections through their normal handlers.
- We will bump the family membership version of each current member in the same statement that writes the re-sent event, so the event is newer than the stored version and is applied, which repairs a row stored as not a member. A member's name is not bumped: a name projection that already stores the current version treats the re-sent event as a duplicate, because it already holds the right name.
- We will re-send only current members and all accounts, including disabled ones. A removed member gets no event, so a projection without a row keeps denying access.
- We will store a first-seen membership, role or name event as what it says, whatever its version. A gap after a stored version still refuses the event, because a later change stored first would otherwise be overwritten by an older one.
- We will run both repairs as migrations, one per owning module: `family_membership_resync` in the family schema and `identity_user_name_resync` in the identity schema. A migration runs once, before the server starts, and the events it writes are new. Pruning does not remove them before a subscriber reads them if that subscriber has a cursor or starts within the retention window; a module added later than the retention period does not receive them.
- We will not add a snapshot event type, copy membership into a lists table in a migration, or raise the outbox retention. The first would need a subscriber in every module. The second would break the rule that a module touches only its own schema. The third does not restore events that were already pruned.

## Consequences

- An upgraded install repairs its family lists, sharing and name directories once, at the upgrade. A fresh install and a projection that is already correct change nothing.
- A member who left and rejoined gets access from the re-sent join, and a removed member gets none.
- The first-seen rule changes every membership, role and name projection. A projection that was installed late and never received a removal now shows the removal's own value, which matches the event log.
- Any new projection of another module's data needs the same resync in its introducing migration, because pruned events are gone. The `new-event` skill says so.
- A projection that already holds an older row with a gap, which can only follow a dead-lettered event, is not repaired by a re-send at the current version. It behaves as before and needs a replay.
- The re-sent events are visible to every subscriber, so each handler must stay idempotent. Calendar's departure record accepts a re-sent join because the bumped version is newer than the last removal.
