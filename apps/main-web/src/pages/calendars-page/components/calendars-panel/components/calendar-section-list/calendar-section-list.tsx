// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DisclosureSection } from "@offgrid/ui";
import { useCollapsibleCalendarSections } from "../../../../../../calendars/use-collapsible-calendar-sections.js";
import { CalendarRow } from "../../../calendar-row/calendar-row.js";
import { calendarListStyle, calendarSectionListStyle } from "./styles.js";
import type { CalendarSectionListProps } from "./types.js";

export const CalendarSectionList = ({ calendars }: CalendarSectionListProps) => {
  const sections = useCollapsibleCalendarSections(calendars);

  return (
    <div style={calendarSectionListStyle} data-testid="calendar-list">
      {sections.map((section) => (
        <DisclosureSection
          key={section.key}
          title={section.title}
          expanded={section.expanded}
          onToggle={section.onToggle}
          testId={section.testId}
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
