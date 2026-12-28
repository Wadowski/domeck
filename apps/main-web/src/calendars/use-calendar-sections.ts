// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { FamilyListContext } from "../families/family-list-context.js";
import { PERSONAL_SECTION_KEY } from "./constants.js";
import { groupCalendarsByOwner } from "./group-calendars-by-owner.js";
import type { Calendar, TitledCalendarSection } from "./types.js";

export const useCalendarSections = (calendars: readonly Calendar[]): TitledCalendarSection[] => {
  const families = useContext(FamilyListContext);
  const { t } = useTranslation();

  return groupCalendarsByOwner(calendars, families).map((section) => ({
    ...section,
    title:
      section.key === PERSONAL_SECTION_KEY
        ? t("calendar.calendars.personal")
        : (section.familyName ?? t("calendar.calendars.unknownFamily")),
  }));
};
