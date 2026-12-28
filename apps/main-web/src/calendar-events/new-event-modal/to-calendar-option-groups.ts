// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SelectOptionGroup } from "@offgrid/ui";
import type { TitledCalendarSection } from "../../calendars/types.js";
import type { FormatFamilyCalendar } from "./types.js";

export const toCalendarOptionGroups = (
  formatFamilyCalendar: FormatFamilyCalendar,
  sections: readonly TitledCalendarSection[],
): SelectOptionGroup[] =>
  sections.map(({ key, title, familyName, calendars }) => ({
    key,
    label: title,
    options: calendars.map((calendar) => ({
      value: calendar.id,
      label:
        familyName === undefined || familyName === calendar.name
          ? calendar.name
          : formatFamilyCalendar(calendar.name, familyName),
    })),
  }));
