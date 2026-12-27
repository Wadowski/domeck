// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DisclosureSection } from "@offgrid/ui";
import { useCalendarSections } from "../../../../../../calendars/use-calendar-sections.js";
import { useCollapsedCalendarSections } from "../../../../../../calendars/use-collapsed-calendar-sections.js";
import { CalendarRow } from "../../../calendar-row/calendar-row.js";
import { calendarListStyle, calendarSectionListStyle } from "./styles.js";
import type { CalendarSectionListProps } from "./types.js";

export const CalendarSectionList = ({ calendars }: CalendarSectionListProps) => {
  const sections = useCalendarSections(calendars);
  const { collapsed, toggleSection } = useCollapsedCalendarSections();

  return (
    <div style={calendarSectionListStyle} data-testid="calendar-list">
      {sections.map((section) => (
        <DisclosureSection
          key={section.key}
          title={section.title}
          expanded={!collapsed.has(section.key)}
          onToggle={() => toggleSection(section.key)}
          testId={`calendar-section-${section.key}`}
        >
          <ul style={calendarListStyle}>
            {section.calendars.map((calendar) => (
              <li key={calendar.id}>
                <CalendarRow calendar={calendar} />
              </li>
            ))}
          </ul>
        </DisclosureSection>
      ))}
    </div>
  );
};
