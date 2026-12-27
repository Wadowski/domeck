# 0086. Food: one-time re-sync of family members, display names and time zones

- **Status:** Accepted

## Context

[ADR 0082](0082-food-family-meal-plans.md) keeps four projections of family members in the `food` schema. On an upgraded install, the projections miss the people who joined before the food projection existed. Their family membership events were delivered and then pruned (7 days by default), or they never existed because the membership was recorded before events carried it. Food then stores no membership row, so `GET /api/food/meal-plan-access` and family plan writes answer 403, and a family of one stays refused for ever. The same gap hides display names of accounts created before the projection, and time zones set before food had an event. ADR 0082 accepted this as a limit and did not build a re-publish mechanism.

The user decided to remove that limit for the existing data. The sync must reach food while the old server is still running during migrations, and it must be safe to deliver twice. Other modules (calendar, files, notes, lists, notifications) keep the same gap and follow up separately.

## Decision

- We will reverse the "no re-publish" limit of ADR 0082 for the membership, role, display name and time zone data of existing accounts. This is a one-time sync, not a startup job.
- Each owning module announces its own data in one migration that reads only its own schema and writes to `outbox.event` in the same transaction:
  - family: `family-member-synced-v1` for each row of `family.family_member`, with the `source_version` of `family.membership_version`;
  - identity: `user-profile-synced-v1` for each row of `identity.user_account`, with `display_name_version`;
  - calendar: the existing `user-time-zone-updated-v1` for each row of `calendar.user_time_zone`, with the row `version`. No new event and no released version changes.
- We will add two new event types, `family-member-synced-v1` and `user-profile-synced-v1`, each consumed by one new food subscriber (`food-family-member-sync`, `food-user-profile-sync`). The time zone subscriber `food-user-time-zone` already exists and accepts gaps.
- The migrations insert the events directly, because `outbox.append_event` refuses any role but `offgrid_app` and migrations run as `offgrid_migrator`, which owns the outbox table. Fresh events are never pruned before delivery.
- Food applies a membership snapshot with version rules: membership is written as `true` when nothing is stored or the stored version is at most the incoming one, so a removal, which always has a higher version, is never brought back. The role is written when nothing is stored or the stored version is lower, and skipped when equal, because role updates carry no version.
- The name handler reuses the existing `userNameChangeOf` and `applyFoodUserNameChange`, which accept gaps and skip duplicate and stale versions. So `packages/user-projection` does not change.
- Both new subscriptions keep the default dead-letter behaviour, so no subscriber halts.
- The new subscribers use new names. Old servers that are still running during the migration cannot advance their cursors past these events, so new names start at cursor 0 and keep the events.
- Event names are an exception to the `<entity>-<created|updated|removed>-v1` rule of [events.md](../../.claude/rules/events.md). `family-member-synced-v1` and `user-profile-synced-v1` describe a one-time snapshot, not a creation, update or removal, and they must stay distinct from `family-member-updated-v1` and `user-profile-updated-v1`. Released names cannot be renamed, so the exception is recorded here.

Rejected:

- Re-publishing `family-member-added-v1`: with no stored row, a version above 1 reads as a gap and stores `is_member = false`.
- Re-publishing `user-profile-updated-v1` or `user-created-v1`: `applyUserNameChange` throws on a gap and halts family, notes, lists and notifications.
- Adding the new events to the existing food subscribers: an old server would consume them and they would be lost.
- A startup job: three marker tables and a startup hook for a one-time action.
- Replaying the outbox: events are pruned.
- Trusting the request's family id in food, or remove and re-add: impossible for a family of one.

## Consequences

- Existing members, admins included, regain family plan access after the upgrade, and family of one works. A member's admin role is restored in food.
- Display names and time zones of accounts that existed before the upgrade reach food, so family members are no longer unnamed.
- Access returns a few seconds after the new server starts, because projections are eventually consistent.
- Removal, name and time zone changes are safe under redelivery because of the version checks. A role change made in the seconds between the migration and the server replacement can be overwritten by an older snapshot when no role row existed yet. The window is seconds.
- If an admin is demoted in that window, the old server's role subscriber consumes the update while food has no role row, so the change does nothing. The snapshot then writes `is_admin = true`, and that stays until the role changes again. Operators fix it by changing the role again.
- The time zone sync reuses `user-time-zone-updated-v1`, which the existing `food-user-time-zone` cursor consumes. The outbox assigns sequence numbers at insert, not at commit, so an old server that publishes during the migration transaction could move its cursor past rows that are not yet visible. The window is small; the time zone query in the food README checks for the result.
- A food subscriber that is already halted stays halted for later changes. Operators check `outbox.dead_letter` and the `food-*` cursors. A sync event that fails repeatedly is dead-lettered, not retried later; recovery then needs a new migration.
- The name events hold display names in the outbox until pruned, as `user-created-v1` does. Only co-members can read them in food, and no log carries a payload.
- Operators can check the upgrade gap with the queries in [modules/food/README.md](../../modules/food/README.md).
