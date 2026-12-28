// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../types.js";
import { PERSONAL_SECTION_KEY } from "./constants.js";
import type { Calendar, CalendarSection } from "./types.js";

export const groupCalendarsByOwner = (
  calendars: readonly Calendar[],
  families: readonly FamilySummary[],
): CalendarSection[] => {
  const knownFamilyIds = families.map((family) => family.id);
  const unknownFamilyIds = calendars.flatMap((calendar) =>
    calendar.familyId === null || knownFamilyIds.includes(calendar.familyId)
      ? []
      : [calendar.familyId],
  );
  const owners = [
    { key: PERSONAL_SECTION_KEY, familyId: null, familyName: undefined },
    ...families.map((family) => ({ key: family.id, familyId: family.id, familyName: family.name })),
    ...[...new Set(unknownFamilyIds)].map((id) => ({
      key: id,
      familyId: id,
      familyName: undefined,
    })),
  ];

  return owners
    .map(({ key, familyId, familyName }) => ({
      key,
      familyName,
      calendars: calendars.filter((calendar) => calendar.familyId === familyId),
    }))
    .filter((section) => section.calendars.length > 0);
};
