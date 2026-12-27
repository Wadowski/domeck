// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { publishMealReminderWithdrawn } from "../../events/event-reminders/publish-meal-reminder-withdrawn.js";
import { deleteEvents } from "../../infrastructure/calendar-events/delete-events.js";
import {
  deleteSourceLinks,
  findSourceLinksOfSource,
  lockSourceLinks,
} from "../../infrastructure/source-links/index.js";
import type { SourceLinkRecord } from "../../infrastructure/source-links/source-link-types.js";
import type { UserSourceKey } from "../../types.js";

export const removeSourceEvents = async (
  tx: ModuleTransaction,
  source: UserSourceKey,
  isRemovable: (link: SourceLinkRecord) => boolean,
): Promise<void> => {
  await withUserContext(tx, source.userId);
  await lockSourceLinks(tx, source);
  const links = (await findSourceLinksOfSource(tx, source)).filter(isRemovable);
  await deleteEvents(
    tx,
    links.map((link) => link.eventId),
  );
  await deleteSourceLinks(tx, links);
  for (const link of links.filter(({ sourceType }) => sourceType === MEAL_PLAN_SOURCE_TYPE)) {
    await publishMealReminderWithdrawn(tx, link);
  }
};
