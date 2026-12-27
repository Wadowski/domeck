// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberSyncedV1,
  userProfileSyncedV1,
  userTimeZoneUpdatedV1,
} from "@offgrid/contracts";
import {
  familyMemberRoleSubscriptionOf,
  familyMembershipSubscriptionOf,
} from "@offgrid/family-projection";
import { userNameSubscriptionsOf, userNameChangeOf } from "@offgrid/user-projection";
import type { FoodSubscriberContext } from "../../types.js";
import { applyFoodUserNameChange } from "./apply-food-user-name-change.js";
import { familyMemberRoleHandler } from "./family-member-role-handler.js";
import { familyMemberSyncedHandler } from "./family-member-synced-handler.js";
import { familyMembershipHandler } from "./family-membership-handler.js";
import { userTimeZoneHandler } from "./user-time-zone-handler.js";

export const registerFamilyMemberSubscribers = (context: FoodSubscriberContext): void => {
  context.eventBus.subscribe({
    name: "food-family-member-sync",
    event: familyMemberSyncedV1,
    runAs: "food",
    handler: (event) => familyMemberSyncedHandler(context.db, event),
  });
  context.eventBus.subscribeToEvents({
    ...familyMembershipSubscriptionOf("food"),
    handler: (event) => familyMembershipHandler(context.db, event),
  });
  context.eventBus.subscribeToEvents({
    ...familyMemberRoleSubscriptionOf("food"),
    handler: (event) => familyMemberRoleHandler(context.db, event),
  });
  const { created, profileUpdated } = userNameSubscriptionsOf({
    prefix: "food-user-directory",
    runAs: "food",
    onFailure: "halt",
    handle: (change) => context.db.$transaction((tx) => applyFoodUserNameChange(tx, change)),
  });
  context.eventBus.subscribe(created);
  context.eventBus.subscribe(profileUpdated);
  context.eventBus.subscribe({
    name: "food-user-profile-sync",
    event: userProfileSyncedV1,
    runAs: "food",
    handler: (event) =>
      context.db.$transaction((tx) => applyFoodUserNameChange(tx, userNameChangeOf(event))),
  });
  context.eventBus.subscribe({
    name: "food-user-time-zone",
    event: userTimeZoneUpdatedV1,
    runAs: "food",
    handler: (event) => userTimeZoneHandler(context.db, event),
  });
};
